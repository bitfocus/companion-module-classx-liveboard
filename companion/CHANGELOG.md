# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.
- Names and commands can contain variables.
- The connection status warns when the event port can't be reached.

### Changed

- Moved to the current Companion module API.
- What is sent and received is always written to the debug log, so the setting for that is gone.

### Fixed

- The Content goto FrameMarker action did nothing.
- Feedbacks did not update for events that end with the content name.
- Changes to the ports only took effect after restarting the connection.

## [1.0.1]

- Last release for Companion 2.
