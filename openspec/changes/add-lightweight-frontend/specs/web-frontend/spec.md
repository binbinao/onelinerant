# Web Frontend Specification

## ADDED Requirements

### Requirement: User Input Interface
The system SHALL provide a text input form for users to enter complaint content.

#### Scenario: Submit complaint text
- **WHEN** user enters text in the input field and clicks submit
- **THEN** the system SHALL send a POST request to `/api/generate` with the text
- **AND** disable the submit button to prevent duplicate submissions

#### Scenario: Empty input validation
- **WHEN** user attempts to submit with empty text
- **THEN** the system SHALL display an error message
- **AND** prevent form submission

### Requirement: Progress Display
The system SHALL display real-time generation progress during video creation.

#### Scenario: Show current stage
- **WHEN** a generation task is in progress
- **THEN** the system SHALL display the current stage name (e.g., "生成画面", "合成视频")
- **AND** display a progress percentage (0-100%)

#### Scenario: Progress bar animation
- **WHEN** progress percentage updates
- **THEN** the system SHALL animate the progress bar smoothly

### Requirement: Video Preview
The system SHALL display the generated video in a preview player.

#### Scenario: Load video on completion
- **WHEN** the generation task completes successfully
- **THEN** the system SHALL display an HTML5 video player with the generated video
- **AND** the video SHALL be in portrait format (9:16 aspect ratio)

#### Scenario: Video playback controls
- **WHEN** video is loaded in the player
- **THEN** the system SHALL provide standard playback controls (play, pause, seek, volume)

### Requirement: Download Functionality
The system SHALL allow users to download the generated video.

#### Scenario: Download button
- **WHEN** user clicks the download button after successful generation
- **THEN** the system SHALL initiate a file download via `/api/download/:taskId`
- **AND** the downloaded file SHALL be named `complaint-drama.mp4`

### Requirement: Error Handling
The system SHALL display user-friendly error messages when generation fails.

#### Scenario: Display error message
- **WHEN** the generation task fails
- **THEN** the system SHALL display the error reason from the API
- **AND** allow the user to try again with a new submission

#### Scenario: Network error handling
- **WHEN** API requests fail due to network issues
- **THEN** the system SHALL display a connectivity error message

### Requirement: Mobile-Friendly Layout
The system SHALL provide a responsive layout optimized for mobile devices.

#### Scenario: Portrait mode display
- **WHEN** accessed on a mobile device in portrait mode
- **THEN** the system SHALL display a full-width layout
- **AND** the video preview SHALL maintain 9:16 aspect ratio

#### Scenario: Desktop display
- **WHEN** accessed on a desktop browser
- **THEN** the system SHALL center the content with a maximum width
- **AND** maintain visual consistency with mobile layout

### Requirement: Static File Serving
The Express server SHALL serve the frontend files from the `public/` directory.

#### Scenario: Serve index.html
- **WHEN** user accesses the root URL `/`
- **THEN** the server SHALL return `public/index.html`

#### Scenario: CORS support
- **WHEN** frontend makes API requests
- **THEN** the server SHALL include appropriate CORS headers
