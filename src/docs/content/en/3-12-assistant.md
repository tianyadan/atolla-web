## Call your personal assistant

Start a voice call in your Leader conversation in Atolla. Allow microphone access on your first call. To use your iPhone, [pair it with your computer](/docs/2-3-relay-pairing) first.

For example, ask the Leader to assign a sign-in fix before you leave home. Call on the way to check progress. If the proposed changes go beyond the original request, interrupt and specify that the team should only address session expiry. Return to the chat to review results saved to the conversation.

- **Assign work.** Describe the goal, workspace and expected outcome. Ask the Leader to [coordinate agents](/docs/3-13-leader) when several people need to contribute.
- **Return to the call.** On supported iPhones with Live Activities enabled, tap the [Dynamic Island](/docs/3-9-observability).
- **Review a command.** Check the source and the exact command before you decide whether to [approve it](/docs/3-5-approval).

## Where to start a call

- Voice calls start only in the **Leader conversation**. On the computer, open the Leader chat and choose "Voice call".
- On the phone, place the call from the Leader chat as well.
- Only one call runs at a time. If another device is already on a call, end it there first.

## Microphone and call controls

- On the first call, allow microphone access when the system asks.
- During a call you can **mute**, switch the speaker, show or hide **live captions**, or **collapse the call** and return to the text chat.
- After you finish a sentence, the Leader replies by voice.

## Interrupt a reply

You can start speaking while the Leader is talking. Playback stops and the Leader listens to your new request. The captions mark the reply as interrupted.

## Assign work and check progress during a call

Casual conversation and work that must be carried out are handled separately:

- Ordinary conversation gets a spoken reply quickly.
- Work that needs execution is handed to the Leader in the background, and the call does not stop for it. You can keep talking, ask how it is going, or assign something else.
- The call screen lists the background tasks from this call and their status, such as received, queued, running, awaiting confirmation, completed or failed.
- When a task finishes, a short spoken summary is played in a pause in the conversation and written to the Leader chat. If you are speaking, only the text is updated.
- Results without enough evidence are marked for verification. A spoken summary is based on the execution record; it is not an independent re-test of the deliverable.

## Confirmation still happens on the card

> [!IMPORTANT]
> High-risk requests such as deployment, pushing and deletion create a confirmation card. If a task needs approval midway, the call tells you which task it is. **Saying "yes" by voice does not replace confirmation.** Open the confirmation card on the authorized desktop workspace or on your phone, check it, and then decide.

Actions the platform forbids are still rejected. The difference between confirmation cards and command approval is covered in [3.13 Leader](/docs/3-13-leader) and [3.5 Remote approval & guardrails](/docs/3-5-approval).

## After you hang up

- Hanging up ends the call.
- **Work already handed to the Leader keeps running.** Results stay in the Leader chat for you to review later.
- The island at the top of the Mac can show the Leader voice-call waveform and offers one-tap hang-up.

## Voice and model settings

Configure the Leader's live calls in **Settings → Voice & models** in the desktop app. The page describes itself as configuring Leader calls on this computer and on connected phones. Before you enable voice for the first time, the app does not download models or probe model providers.

| Option | What to do |
| --- | --- |
| Cloud | Choose Qwen or OpenAI, enter the matching API key, then save and enable |
| Local | Download and select local recognition and synthesis models; local reasoning needs a running Ollama |
| Mixed | For example, keep recognition and reasoning on this computer and send only speech synthesis to the cloud |

- After saving, use the preview and the call-path test to check the setup. Tests use fixed samples: they do not read the microphone and do not create tasks.
- Any step set to a cloud provider sends the matching audio or text to that provider. Tests and calls may incur charges.
- Another computer can use local models on a home Mac through the relay. Sharing covers voice, text and reasoning results only. It does not grant the other computer file access or permission to run commands.

## Before calling from your phone

1. The computer is on, Atolla is running, and voice is enabled.
2. The relay is enabled on the computer, the voice settings show the phone relay as connected, and the phone can unlock this computer.
3. On the phone, open **Settings → Voice & notifications**, choose this computer and check the service status. Models and API keys are managed on the computer.
4. Place the call from the Leader chat on the phone.

> [!NOTE]
> If the computer is offline, the phone cannot use this calling service on its own. If the call screen says the voice service is offline, switch to text chat for now.

## Control connected smart home devices

Give an agent access to a device through a configured skill or tool. Limit permissions to the devices and actions you want to allow. For example, after connecting a dimmable study lamp, say “Set the study lamp to 30%.” Specify the room and lamp if several match.

Available actions depend on the device, integration and granted permissions. The homepage demo only changes the sample scene. It never connects to a microphone or a physical device.
