/**
 * Service for managing notification logic and triggers.
 */
const NotificationService = {
	/**
	 * Schedules a one-time trigger for a notification.
	 * @param {Object} event - The calendar event object.
	 * @param {string} type - Notification type identifier.
	 * @param {string} label - Human readable label (e.g. '5分前').
	 * @param {Date} triggerTime - The time to fire the trigger.
	 */
	schedule: function (event, type, label, triggerTime) {
		// Note: 'sendNotification' must be a global function in the script project.
		const trigger = ScriptApp.newTrigger('sendNotification')
			.timeBased()
			.at(triggerTime)
			.create();

		const triggerId = trigger.getUniqueId();

		const payload = {
			eventId: event.getId(),
			title: event.getTitle(),
			startTime: event.getStartTime().toISOString(),
			type: type,
			label: label,
			triggerId: triggerId
		};

		StorageService.saveTriggerData(triggerId, payload);
		console.log(`Scheduling ${label} for '${event.getTitle()}' at ${triggerTime}`);
	},

	/**
	 * Handles the trigger callback (logic for sendNotification).
	 * @param {Object} e - The event object from the trigger.
	 */
	handleTriggerCallback: function (e) {
		const triggerId = e.triggerUid;
		const data = StorageService.getTriggerData(triggerId);

		if (!data) {
			console.error(`No data found for trigger ${triggerId}`);
			return;
		}

		const startTime = new Date(data.startTime);
		const now = new Date();

		// Calculate time diff for display
		const diffMs = startTime.getTime() - now.getTime();
		const diffMinutes = Math.round(diffMs / 60000);

		const message = `[Calendar Reminder]
Title: ${data.title}
Time: ${startTime.toLocaleString()}
Status: Starts in about ${diffMinutes} minutes (${data.label})`;

		const discordPayload = {
			content: message,
			embeds: [{
				title: data.title,
				description: `Starts at ${startTime.toLocaleString()}`,
				fields: [
					{ name: "Time Left", value: data.label, inline: true },
					{ name: "Scheduled Start", value: startTime.toISOString(), inline: true }
				]
			}]
		};

		const webhookUrl = StorageService.getValidationConfig().webhookUrl;
		if (webhookUrl) {
			DiscordService.sendWebhook(webhookUrl, discordPayload);
			console.log(`Sent webhook for ${data.title} (${data.label})`);
		} else {
			console.error('Webhook URL not set, cannot send notification.');
		}

		// Cleanup
		this.cleanup(triggerId, data.eventId, data.type);
	},

	/**
	 * Cleans up trigger and data after execution.
	 */
	cleanup: function (triggerId, eventId, type) {
		StorageService.removeTriggerData(triggerId);

		const triggers = ScriptApp.getProjectTriggers();
		for (const t of triggers) {
			if (t.getUniqueId() === triggerId) {
				ScriptApp.deleteTrigger(t);
				break;
			}
		}
	}
};
