## ADDED Requirements

### Requirement: Environment Configuration
The system SHALL use a `.env` file to configure Tencent Cloud Hunyuan SDK connection and model options.

#### Scenario: Environment file loading
- **WHEN** the application starts
- **THEN** the system SHALL load configuration from a `.env` file in the project root
- **AND** the system SHALL validate that required configuration keys are present
- **AND** if required keys are missing, the system SHALL fail to start with a clear error message

#### Scenario: Hunyuan SDK configuration
- **WHEN** loading configuration
- **THEN** the system SHALL read the following configuration keys:
  - `TENCENT_SECRET_ID`: Tencent Cloud secret ID for authentication
  - `TENCENT_SECRET_KEY`: Tencent Cloud secret key for authentication
  - `TENCENT_REGION`: Region for Hunyuan service (e.g., ap-beijing, ap-shanghai)
  - `HUNYUAN_MODEL_SCRIPT`: Model name for script generation (e.g., hunyuan-lite, hunyuan-pro)
  - `HUNYUAN_MODEL_IMAGE`: Model name for image generation
  - `HUNYUAN_MODEL_TTS`: Model name for text-to-speech
  - `HUNYUAN_MODEL_MODERATION`: Model name for content moderation

#### Scenario: Configuration validation
- **WHEN** configuration is loaded
- **THEN** the system SHALL validate that all required keys have non-empty values
- **AND** the system SHALL validate that region values are from an allowed list
- **AND** the system SHALL validate that model names are from an allowed list
- **AND** if validation fails, the system SHALL log specific errors and fail to start

### Requirement: SDK Initialization
The system SHALL initialize the Tencent Cloud Hunyuan SDK using configuration from the `.env` file.

#### Scenario: SDK client creation
- **WHEN** the application initializes
- **THEN** the system SHALL create Hunyuan SDK client instances using credentials from `.env`
- **AND** the system SHALL configure the client with the specified region
- **AND** the system SHALL verify SDK connection before processing requests

#### Scenario: Model selection
- **WHEN** making API calls to Hunyuan services
- **THEN** the system SHALL use the model names specified in `.env` configuration
- **AND** the system SHALL allow different models for different capabilities (script, image, TTS, moderation)
- **AND** the system SHALL handle model-specific parameters appropriately
