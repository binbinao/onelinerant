## ADDED Requirements

### Requirement: Video Assembly
The system SHALL combine the four panel images and audio into a single vertical video file.

#### Scenario: Video creation
- **WHEN** all 4 panel images and the final audio file are available
- **THEN** the system SHALL create a video sequence showing each panel in order
- **AND** each panel SHALL be displayed for an appropriate duration matching the audio
- **AND** the video SHALL transition smoothly between panels

#### Scenario: Video format
- **WHEN** video is synthesized
- **THEN** the video SHALL be in MP4 format
- **AND** the video SHALL be in portrait orientation (1080x1920 pixels)
- **AND** the video SHALL have a frame rate of at least 24 fps
- **AND** the video duration SHALL be between 15 and 30 seconds

### Requirement: Subtitle and Text Overlay
The system SHALL add subtitles and text overlays (including dialogue bubbles) to the video.

#### Scenario: Subtitle addition
- **WHEN** video is being synthesized
- **THEN** the system SHALL add subtitles for all narration and dialogue
- **AND** subtitles SHALL be synchronized with the audio
- **AND** subtitles SHALL be clearly readable with appropriate font size and contrast

#### Scenario: Dialogue bubble overlay
- **WHEN** dialogue is present in a panel
- **THEN** the system SHALL overlay dialogue bubbles or text boxes on the corresponding images
- **AND** text bubbles SHALL be positioned to not obstruct important visual elements
- **AND** text bubbles SHALL appear and disappear in sync with the audio

### Requirement: Audio-Video Synchronization
The system SHALL ensure perfect synchronization between audio and video elements.

#### Scenario: Synchronization accuracy
- **WHEN** video is synthesized
- **THEN** audio SHALL start and end precisely with the video
- **AND** each panel's visual display SHALL match the corresponding audio segment
- **AND** subtitles SHALL appear in sync with spoken words

#### Scenario: Final video output
- **WHEN** video synthesis is complete
- **THEN** the system SHALL save the final video file to a designated output directory
- **AND** the video file SHALL be ready for download or sharing
