/**
 * Sets up the project triggers.
 * Run this function manually once to initialize triggers.
 */
function setup() {
	const triggers = ScriptApp.getProjectTriggers();
	const triggerHandlers = triggers.map(t => t.getHandlerFunction());

	// 1. Setup Scheduler (Every 30 minutes)
	if (!triggerHandlers.includes('scheduler')) {
		ScriptApp.newTrigger('scheduler')
			.timeBased()
			.everyMinutes(30)
			.create();
		console.log('Created scheduler trigger (every 30 mins)');
	} else {
		console.log('scheduler trigger already exists');
	}

	// 2. Setup Cleanup (Every Day)
	if (!triggerHandlers.includes('dailyCleanup')) {
		ScriptApp.newTrigger('dailyCleanup')
			.timeBased()
			.everyDays(1)
			.atHour(4) // Optional: run at 4am
			.create();
		console.log('Created dailyCleanup trigger (every day)');
	} else {
		console.log('dailyCleanup trigger already exists');
	}
}

/**
 * Main scheduler function.
 * Run this via the 'scheduler' trigger (every 30 mins).
 */
function scheduler() {
	EventService.processUpcomingEvents();
}

/**
 * Daily cleanup function.
 * Run this via the 'dailyCleanup' trigger (every day).
 */
function dailyCleanup() {
	StorageService.cleanupOldTriggerData();
}

/**
 * The function called by the one-time trigger.
 * MUST be global for ScriptApp triggers to find it.
 */
function sendNotification(e) {
	NotificationService.handleTriggerCallback(e);
}
