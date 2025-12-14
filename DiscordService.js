/**
 * Service for interacting with Discord via Webhooks.
 */
const DiscordService = {
	/**
	 * Sends a payload to the configured Discord Webhook.
	 * @param {string} webhookUrl - The Discord Webhook URL.
	 * @param {Object} payload - The payload to send (Discord message format).
	 */
	sendWebhook: function (webhookUrl, payload) {
		const options = {
			method: 'post',
			contentType: 'application/json',
			payload: JSON.stringify(payload)
		};

		try {
			UrlFetchApp.fetch(webhookUrl, options);
		} catch (err) {
			console.error(`Failed to send webhook: ${err}`);
			throw err;
		}
	}
};
