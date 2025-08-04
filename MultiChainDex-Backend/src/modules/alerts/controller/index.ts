import { cancelAlerts } from "./cancel"
import { createAlert } from "./create"
import { listAlerts } from "./list"
import { registerFcm } from "./register.fcm"
import { removeFcm } from "./remove.fcm"


export default {
	createAlert,
	cancelAlerts,
	listAlerts,
	registerFcm,
	removeFcm
}
