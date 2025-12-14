/**
 * Service for handling script properties and persistence.
 */
const StorageService = {
	getScriptProperties: function () {
		return PropertiesService.getScriptProperties();
	},

	get: function (key) {
		return this.getScriptProperties().getProperty(key);
	},

	set: function (key, value) {
		this.getScriptProperties().setProperty(key, value);
	},

	remove: function (key) {
		this.getScriptProperties().deleteProperty(key);
	},

	getValidationConfig: function () {
		return {
			webhookUrl: this.get('DISCORD_WEBHOOK_URL'),
			calendarId: this.get('CALENDAR_ID') || 'primary'
		};
	},

	getEventHandledData: function (eventId) {
		const key = `handled_${eventId}`;
		const json = this.get(key);
		if (!json) return {};
		try {
			return JSON.parse(json);
		} catch (e) {
			console.error(`Error parsing handled data for ${eventId}:`, e);
			return {};
		}
	},

	isEventHandled: function (eventId, type) {
		const data = this.getEventHandledData(eventId);
		return data[type] ? true : false;
	},

	markEventHandled: function (eventId, type, startTimeMs) {
		const key = `handled_${eventId}`;
		const data = this.getEventHandledData(eventId);
		data[type] = startTimeMs;
		this.set(key, JSON.stringify(data));
	},

	saveTriggerData: function (triggerId, data) {
		const key = `trigger_data_${triggerId}`;
		this.set(key, JSON.stringify(data));
	},

	getTriggerData: function (triggerId) {
		const key = `trigger_data_${triggerId}`;
		const json = this.get(key);
		return json ? JSON.parse(json) : null;
	},

	removeTriggerData: function (triggerId) {
		const key = `trigger_data_${triggerId}`;
		this.remove(key);
	},

	removeEventHandled: function (eventId) {
		const key = `handled_${eventId}`;
		this.remove(key);
	},

	getAllHandledEventIds: function () {
		const props = this.getScriptProperties().getProperties();
		const eventIds = [];
		for (const key in props) {
			if (key.startsWith('handled_')) {
				const eventId = key.substring('handled_'.length);
				eventIds.push(eventId);
			}
		}
		return eventIds;
	},

	/**
	 * Cleans up handled_ properties for events not in the current future event list.
	 * @param {Array<string>} currentEventIds - Array of event IDs from current calendar scan
	 */
	cleanupOldHandledEvents: function (currentEventIds) {
		const handledEventIds = this.getAllHandledEventIds();
		handledEventIds.forEach(eventId => {
			if (!currentEventIds.includes(eventId)) {
				this.removeEventHandled(eventId);
				console.log(`Cleaned up handled property for past event: ${eventId}`);
			}
		});
	},

	/**
	 * Cleans up old trigger_data_ properties.
	 */
	cleanupOldTriggerData: function () {
		const props = this.getScriptProperties().getProperties();
		const now = new Date().getTime();
		const ONE_DAY_MS = 24 * 60 * 60 * 1000;

		for (const key in props) {
			if (key.startsWith('trigger_data_')) {
				try {
					const data = JSON.parse(props[key]);
					const startTime = new Date(data.startTime).getTime();
					if (now > startTime + ONE_DAY_MS) {
						this.remove(key);
						console.log(`Cleaned up old trigger data: ${key}`);
					}
				} catch (e) {
					this.remove(key);
				}
			}
		}
	}
};
