/**
 * Service for scanning calendar and processing events.
 */
const EventService = {
	/**
	 * Main logic to scan calendar and schedule upcoming notifications.
	 */
	processUpcomingEvents: function () {
		const config = StorageService.getValidationConfig();

		if (!config.webhookUrl) {
			console.error("DISCORD_WEBHOOK_URL is not set in Script Properties.");
			return;
		}

		const calendar = CalendarApp.getCalendarById(config.calendarId);
		if (!calendar) {
			console.error(`Calendar not found: ${config.calendarId}`);
			return;
		}

		const now = new Date();
		// Look ahead 2 hours
		const lookAheadHours = 2;
		const endTime = new Date(now.getTime() + (lookAheadHours * 60 * 60 * 1000));

		const events = calendar.getEvents(now, endTime);
		console.log(`Found ${events.length} events between ${now} and ${endTime}`);

		const currentEventIds = events.map(event => event.getId());

		events.forEach(event => {
			this.processEvent(event);
		});

		// Cleanup handled_ properties for events not in current list (past events)
		StorageService.cleanupOldHandledEvents(currentEventIds);
	},

	processEvent: function (event) {
		const eventId = event.getId();
		const startTime = event.getStartTime();
		const now = new Date();

		// Define notification types
		const notifications = [
			{ type: '1_hour_before', offsetMs: 60 * 60 * 1000, label: '1時間前' },
			{ type: '5_min_before', offsetMs: 5 * 60 * 1000, label: '5分前' }
		];

		notifications.forEach(note => {
			const triggerTime = new Date(startTime.getTime() - note.offsetMs);
			const timeUntilTrigger = triggerTime.getTime() - now.getTime();
			const SCHEDULER_INTERVAL_BUFFER_MS = 60 * 60 * 1000;

			// Schedule if future and within buffer
			if (timeUntilTrigger > 0 && timeUntilTrigger <= SCHEDULER_INTERVAL_BUFFER_MS) {
				if (!StorageService.isEventHandled(eventId, note.type)) {
					NotificationService.schedule(event, note.type, note.label, triggerTime);
					StorageService.markEventHandled(eventId, note.type, startTime.getTime());
				}
			}
		});
	}
};
