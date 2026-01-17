## ADDED Requirements

### Requirement: Four-Panel Script Generation
The system SHALL generate a four-panel script structure from user input, following the "golden 4-panel" format: Setup & Conflict, Escalation, Climax & Reversal, Resolution & Punchline.

#### Scenario: Successful script generation
- **WHEN** a user submits approved text input "老板又在群里@我加班"
- **THEN** the system SHALL call the Tencent Cloud Hunyuan LLM API with a structured prompt
- **AND** the system SHALL use the model specified in `HUNYUAN_MODEL_SCRIPT` environment variable
- **AND** the system SHALL receive a JSON response containing 4 panels
- **AND** each panel SHALL include: scene description, dialogue/narration, visual elements
- **AND** the script SHALL follow the 4-panel dramatic structure

#### Scenario: Script structure validation
- **WHEN** the LLM returns a script
- **THEN** the system SHALL validate that all 4 panels are present
- **AND** the system SHALL validate that each panel has required fields (scene, dialogue, visual)
- **AND** if validation fails, the system SHALL retry generation up to 2 times

#### Scenario: Hunyuan LLM API failure
- **WHEN** the Hunyuan LLM API call fails or times out
- **THEN** the system SHALL retry the request up to 2 times with exponential backoff
- **AND** if all retries fail, the system SHALL return an error message to the user
- **AND** the system SHALL log the error with SDK error codes for debugging

### Requirement: Script Format
The system SHALL generate scripts in a structured JSON format that can be easily parsed by downstream components.

#### Scenario: JSON structure
- **WHEN** a script is generated
- **THEN** the script SHALL be in JSON format with the following structure:
  - `panels`: array of 4 panel objects
  - Each panel object SHALL contain: `panelNumber`, `scene`, `dialogue`, `narration`, `visualElements`
- **AND** the system SHALL validate the JSON structure before proceeding

### Requirement: Style Consistency
The system SHALL generate scripts in a consistent "complaint drama" style that matches user expectations.

#### Scenario: Style application
- **WHEN** generating a script
- **THEN** the system SHALL use a predefined style prompt that emphasizes:
  - Relatable workplace/life situations
  - Dramatic escalation
  - Humorous resolution
  - Emotional resonance
