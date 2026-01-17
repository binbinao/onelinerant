## ADDED Requirements

### Requirement: Four-Panel Image Generation
The system SHALL generate four images corresponding to the four panels of the script using text-to-image AI.

#### Scenario: Successful image generation
- **WHEN** a validated script is received
- **THEN** the system SHALL generate a prompt for each panel based on scene description and visual elements
- **AND** the system SHALL call the Tencent Cloud Hunyuan text-to-image API for each panel
- **AND** the system SHALL use the model specified in `HUNYUAN_MODEL_IMAGE` environment variable
- **AND** the system SHALL receive 4 images in a consistent style
- **AND** each image SHALL be in portrait orientation (suitable for vertical video)

#### Scenario: Image style consistency
- **WHEN** generating images for all 4 panels
- **THEN** all images SHALL use the same visual style (e.g., realistic, anime, claymation)
- **AND** the system SHALL include style parameters in each image generation request
- **AND** characters SHALL maintain consistent appearance across panels

#### Scenario: Image generation failure
- **WHEN** an image generation API call fails
- **THEN** the system SHALL retry the specific panel up to 2 times
- **AND** if all retries fail, the system SHALL return an error and allow the user to retry the entire generation

### Requirement: Image Storage
The system SHALL download and store generated images locally for video synthesis.

#### Scenario: Image download
- **WHEN** images are successfully generated
- **THEN** the system SHALL download each image from the API
- **AND** the system SHALL save images to a local temporary directory
- **AND** the system SHALL maintain image order corresponding to panel numbers

#### Scenario: Image format
- **WHEN** images are saved
- **THEN** images SHALL be in a format suitable for video synthesis (e.g., PNG or JPEG)
- **AND** images SHALL have a resolution of at least 1080x1920 pixels (portrait orientation)
