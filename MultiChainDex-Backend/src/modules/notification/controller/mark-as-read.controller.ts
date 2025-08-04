import { Request, Response } from 'express'
import requestValidator from '@helpers/request-validator.helper'
import { MarkAsReadDTO } from '../dto'

// Fields available for sorting
export const sortFieldsOfGetAllNotifications = {
	key: ['createdAt'],
	object: {
		createdAt: 'createdAt',
	},
}

export default async function MarkAsRead(req: Request, res: Response) {
	// Validate request
	const errors = await requestValidator(MarkAsReadDTO, req.body)
	if (errors) {
		return res.unprocessableEntity({ errors })
	}

	const { _notification, isMarkAsAllRead } = req.body
	const { _id } = req.user

	if (_notification) {
		const notification = await App.Models.Notification.findOne({
			_id: _notification,
			_account: _id,
		})
		if (!notification) {
			return res.badRequest({
				message: 'Notification is not exist.',
			})
		}

		notification.isRead = true
		notification.readAt = new Date()
		await notification.save()
	}

	if (isMarkAsAllRead || isMarkAsAllRead == 'true') {
		await App.Models.Notification.updateMany(
			{ _account: _id, isRead: false },
			{ $set: { isRead: true, readAt: new Date() } }
		)
	}

	return res.success({
		message: 'Notification mark as read',
	})
}
