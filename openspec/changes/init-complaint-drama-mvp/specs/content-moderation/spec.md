## ADDED Requirements

### Requirement: Pre-generation Content Moderation
The system SHALL moderate user input before generating any content to prevent inappropriate or harmful material.

#### Scenario: Sensitive content detection
- **WHEN** user input contains sensitive words or phrases (violence, hate speech, explicit content)
- **THEN** the system SHALL reject the input
- **AND** the system SHALL return a clear error message indicating why the content was rejected
- **AND** the system SHALL NOT proceed with script generation

#### Scenario: Safe content approval
- **WHEN** user input passes content moderation checks
- **THEN** the system SHALL approve the input
- **AND** the system SHALL proceed with script generation

#### Scenario: Moderation API failure
- **WHEN** the content moderation API is unavailable or returns an error
- **THEN** the system SHALL fall back to local keyword filtering
- **AND** if local filtering also fails, the system SHALL reject the input with an appropriate error message

### Requirement: Multi-level Moderation
The system SHALL use both keyword-based and AI-based moderation for comprehensive content safety.

#### Scenario: Keyword filtering
- **WHEN** user input is received
- **THEN** the system SHALL first check against a predefined sensitive keyword list
- **AND** if keywords are found, the system SHALL reject immediately without API call

#### Scenario: AI-based moderation
- **WHEN** user input passes keyword filtering
- **THEN** the system SHALL call the Tencent Cloud Hunyuan content moderation API for deeper analysis
- **AND** the system SHALL use the model specified in `HUNYUAN_MODEL_MODERATION` environment variable
- **AND** the system SHALL respect the API's moderation decision
