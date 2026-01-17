## ADDED Requirements

### Requirement: Text Input
The system SHALL accept text input from users containing their complaint or grievance in natural language.

#### Scenario: User submits text complaint
- **WHEN** a user provides a text input such as "老板又在群里@我加班"
- **THEN** the system SHALL accept and store the input for processing
- **AND** the system SHALL validate that the input is not empty
- **AND** the system SHALL trim leading and trailing whitespace

#### Scenario: Empty input rejection
- **WHEN** a user submits an empty or whitespace-only input
- **THEN** the system SHALL reject the input
- **AND** the system SHALL return an error message prompting the user to provide content

#### Scenario: Input length validation
- **WHEN** a user submits text input
- **THEN** the system SHALL validate that the input length is between 1 and 500 characters
- **AND** if the input exceeds 500 characters, the system SHALL reject it with an appropriate error message

### Requirement: Input Sanitization
The system SHALL sanitize user input to remove potentially harmful characters while preserving the meaning.

#### Scenario: Basic sanitization
- **WHEN** user input contains special characters or control characters
- **THEN** the system SHALL remove or escape potentially harmful characters
- **AND** the system SHALL preserve the core content and meaning
