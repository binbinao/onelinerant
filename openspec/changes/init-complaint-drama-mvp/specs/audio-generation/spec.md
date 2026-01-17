## ADDED Requirements

### Requirement: Narration Audio Generation
The system SHALL generate audio narration for each panel using text-to-speech (TTS) technology.

#### Scenario: Narration generation
- **WHEN** a script with narration text is available
- **THEN** the system SHALL call the Tencent Cloud Hunyuan TTS API for each panel's narration
- **AND** the system SHALL use the model specified in `HUNYUAN_MODEL_TTS` environment variable
- **AND** the system SHALL generate audio files for each narration segment
- **AND** the audio SHALL use a voice appropriate for the complaint drama style

#### Scenario: Dialogue audio generation
- **WHEN** a script contains dialogue between characters
- **THEN** the system SHALL generate separate audio files for each character's dialogue
- **AND** the system SHALL use distinct voices for different characters when applicable

#### Scenario: Audio timing
- **WHEN** audio files are generated
- **THEN** the total audio duration SHALL be between 15 and 30 seconds
- **AND** each panel's audio SHALL be appropriately timed to match the visual pacing

### Requirement: Audio Synthesis
The system SHALL combine narration and dialogue audio into a single audio track.

#### Scenario: Audio merging
- **WHEN** all audio segments are generated
- **THEN** the system SHALL merge narration and dialogue in the correct sequence
- **AND** the system SHALL ensure smooth transitions between segments
- **AND** the final audio SHALL be in a format compatible with video synthesis (e.g., MP3 or WAV)

#### Scenario: Audio storage
- **WHEN** audio is synthesized
- **THEN** the system SHALL save the final audio file to a local temporary directory
- **AND** the system SHALL maintain the audio file until video synthesis is complete

### Requirement: Background Music and Sound Effects
The system SHALL optionally add background music and sound effects to enhance the drama.

#### Scenario: Background music addition
- **WHEN** audio synthesis is complete
- **THEN** the system MAY add subtle background music that matches the emotional tone
- **AND** background music SHALL not overpower narration or dialogue

#### Scenario: Sound effects
- **WHEN** appropriate (e.g., message notification sounds, sighs)
- **THEN** the system MAY add sound effects that enhance the narrative
- **AND** sound effects SHALL be appropriately timed with visual elements
