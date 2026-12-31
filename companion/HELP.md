# ClassX LiveBoard

Controls the contents of a ClassX LiveBoard project.

## Setup

In LiveBoard, look up the ports in **Settings > Misc > Remote connections**. Give every content of your project a unique name.

## Configuration

- **Address**: the IP address or hostname of the LiveBoard computer. Use 127.0.0.1 if it is this computer.
- **Command port**: 301 by default.
- **Event port**: 401 by default. The feedbacks and **Content Tap** need it.

## Actions

- **Content Play**, **Content Resume**, **Content Pause** and **Content Stop**
- **Content Tap**: plays a stopped content, resumes a paused one and stops a playing one.
- **Stop all contents**
- **Content goto FrameMarker**, **Content next FrameMarker** and **Content previous FrameMarker**
- **Execute command**: sends any LBC command.

## Feedbacks

- **Content stopped**, **Content paused** and **Content playing**

LiveBoard only reports changes, so a content counts as stopped until its first change after connecting.

## Presets

There is a preset for every content in the project. It uses **Content Tap** and shows the state of the content.
