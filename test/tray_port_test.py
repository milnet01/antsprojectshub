"""The tray must talk to the port the server actually has, not the one it guessed.

Run with the rest of the suite: `npm test`, or on its own:
    python3 -m unittest discover -s test -p '*_test.py'
"""

import importlib.util
import os
import unittest
from unittest import mock

_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                     "tray", "ants-stats-tray.py")
_spec = importlib.util.spec_from_file_location("ants_stats_tray", _PATH)
tray = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(tray)


class ParseUnitEnv(unittest.TestCase):
    def test_reads_systemctl_show_output(self):
        self.assertEqual(
            tray.parse_unit_env("Environment=STATS_PORT=4321 STATS_REFRESH_HOURS=24"),
            {"STATS_PORT": "4321", "STATS_REFRESH_HOURS": "24"},
        )

    def test_a_unit_with_no_environment(self):
        self.assertEqual(tray.parse_unit_env("Environment="), {})

    def test_a_unit_that_could_not_be_read(self):
        self.assertEqual(tray.parse_unit_env(""), {})

    def test_quoted_values(self):
        # systemd quotes any value containing spaces.
        self.assertEqual(
            tray.parse_unit_env('Environment=PORT=5997 NOTE="two words"'),
            {"PORT": "5997", "NOTE": "two words"},
        )

    def test_a_line_that_does_not_parse_is_not_fatal(self):
        with mock.patch.object(tray, "log") as log:
            self.assertEqual(tray.parse_unit_env("Environment=PORT=5997 NOTE=it's"), {})
        log.assert_called_once()


class ResolvePort(unittest.TestCase):
    def test_default(self):
        self.assertEqual(tray.resolve_port({}), 4321)

    def test_unit_stats_port(self):
        self.assertEqual(tray.resolve_port({"STATS_PORT": "5001"}), 5001)

    def test_unit_port_wins_over_unit_stats_port(self):
        self.assertEqual(
            tray.resolve_port({"PORT": "5997", "STATS_PORT": "4321"}), 5997
        )

    def test_a_drop_in_override_is_followed(self):
        # The regression this whole function exists for: the service is started by systemd, so
        # a drop-in override never reaches the tray's own environment. A tray that trusted
        # its own STATS_PORT here would open 4321 and POST /refresh into nothing.
        with mock.patch.dict(os.environ, {"PORT": "4322", "STATS_PORT": "4321"}):
            self.assertEqual(tray.resolve_port({"PORT": "5997"}), 5997)

    def test_unusable_values_fall_through(self):
        # The tray only reads a port; the server is the one that refuses to start on a bad
        # one. Guessing 4321 here is right — it is what an unset PORT would have meant.
        for bad in ("abc", "[abc]", "", "0", "80", "65536", "5999.5", " 5997 "):
            self.assertEqual(tray.resolve_port({"PORT": bad}), 4321, bad)

    def test_stats_port_is_as_lenient_as_the_server(self):
        # lib/port.mjs uses any STATS_PORT number unchecked, so a low one is where it listens.
        self.assertEqual(tray.resolve_port({"STATS_PORT": "80"}), 80)
        for bad in ("0", "abc", "", "²"):
            self.assertEqual(tray.resolve_port({"STATS_PORT": bad}), 4321, bad)


class PortMoves(unittest.TestCase):
    """A drop-in can move the server while the tray is already running."""

    def setUp(self):
        moved = mock.patch.object(tray, "unit_environment", return_value={"PORT": "5997"})
        port = mock.patch.multiple(tray, PORT=4321, URL="http://127.0.0.1:4321")
        for patch in (moved, port, mock.patch.object(tray, "log"),
                      mock.patch.object(tray, "is_running", return_value=True)):
            patch.start()
            self.addCleanup(patch.stop)

    def test_the_regular_check_follows_it(self):
        icon = mock.Mock(busy=False)
        tray.StatsTray.sync(icon)
        self.assertIn("127.0.0.1:5997", icon.setToolTip.call_args.args[0])

    def test_opening_follows_it(self):
        with mock.patch.object(tray.subprocess, "Popen") as popen:
            tray.StatsTray.open_dashboard(mock.Mock())
        popen.assert_called_once_with(["xdg-open", "http://127.0.0.1:5997"])

    def test_refreshing_follows_it(self):
        with mock.patch.object(tray.urllib.request, "urlopen") as urlopen:
            tray.post_refresh()
        self.assertEqual(urlopen.call_args.args[0].full_url, "http://127.0.0.1:5997/refresh")

    def test_headless_follows_it(self):
        with mock.patch.object(tray, "unit_installed", return_value=True), \
                mock.patch.object(tray.time, "sleep", side_effect=KeyboardInterrupt), \
                self.assertRaises(KeyboardInterrupt):
            tray.run_headless()
        self.assertEqual(tray.log.call_args.args[0], "server running on http://127.0.0.1:5997")


class Quit(unittest.TestCase):
    """Quit stops the server; the icon goes only once that has happened."""

    def quit(self, stop_code, still_running):
        def at_once(fn, on_done):  # run_async without the thread
            try:
                fn()
            except RuntimeError as err:
                on_done(False, str(err))
            else:
                on_done(True, "")

        icon = mock.Mock(busy=False)
        with mock.patch.object(tray, "run_async", side_effect=at_once) as run_async, \
                mock.patch.object(tray, "systemctl", return_value=stop_code), \
                mock.patch.object(tray, "is_running", return_value=still_running), \
                mock.patch.object(tray, "QApplication") as app:
            tray.StatsTray.quit(icon)
        run_async.assert_called_once()  # never on the menu's own thread
        return icon, app.instance.return_value.quit

    def test_a_clean_stop_quits(self):
        icon, app_quit = self.quit(0, False)
        app_quit.assert_called_once()
        icon.note.assert_not_called()

    def test_a_failed_stop_stays_and_says_so(self):
        icon, app_quit = self.quit(1, True)
        app_quit.assert_not_called()
        self.assertIn("Could not stop the server", icon.note.call_args.args[1])
        self.assertFalse(icon.busy)

    def test_a_server_already_gone_does_not_trap_the_icon(self):
        _, app_quit = self.quit(5, False)
        app_quit.assert_called_once()


class Headless(unittest.TestCase):
    def test_managed(self):
        self.assertTrue(tray.is_headless({"LWSM_MANAGED": "1"}))

    def test_absent_or_anything_else_behaves_as_today(self):
        # A presentation hint with no security value: unauthenticated and trivially forged.
        # Exact "1" only, so nothing else is read as consent in either direction.
        self.assertFalse(tray.is_headless({}))
        for other in ("0", "", "true", "yes", "2", "1 "):
            self.assertFalse(tray.is_headless({"LWSM_MANAGED": other}), other)


if __name__ == "__main__":
    unittest.main()
