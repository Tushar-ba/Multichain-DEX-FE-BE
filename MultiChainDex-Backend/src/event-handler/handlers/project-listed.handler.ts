import moment from 'moment'
import mongoose, { ClientSession } from 'mongoose'
import constant from '@core/constants'
import { sendMail } from '@helpers/ses.helper'

export default async (event: any) => {
	try {
		if (event) {
			const { transactionHash, returnValues } = event
			const { _project } = JSON.parse(returnValues.metadata)
			const projectId = Number(returnValues.projectId)
			// const projectOwner = returnValues.projectOwner
			const token = returnValues.token
			// const tokenPrice = decimalToMatic(weiToEther(Number(returnValues.tokenPrice)))
			const minInvestment = Number(returnValues.minInvestment)
			const softCap = Number(returnValues.softCap)
			const hardCap = Number(returnValues.hardCap)
			const startTime = moment.unix(Number(returnValues.startTime))
			const endTime = moment.unix(Number(returnValues.endTime))
			const platformPercentage = Number(returnValues.platformPercentage)
			// const listingFee = decimalToMatic(weiToEther(Number(returnValues.listingFee)))
			const lockupDurationInMonths =
				constant.PROJECT.LOCKUP_PERIOD_IN_MONTHS[Number(returnValues.duration)]

			// Add fee if applicable
			const platformFee = {
				value: 0,
				unit: constant.PLATFORM_VARIABLE.METADATA.UNIT[0],
			}
			if (platformPercentage && platformPercentage > 0) {
				platformFee.value = platformPercentage
			}
			const feeAmount = {
				value: 0,
				currency: constant.CURRENCIES[0],
			}
			// if (listingFee && listingFee > 0) {
			// 	feeAmount.value = listingFee
			// }

			// if (_project) {
			// 	// const project = await App.Models.Project.findById(_project).populate('_user')
			// 	if (project) {
			// 		const session: ClientSession = await mongoose.startSession()
			// 		session.startTransaction()

			// 		try {
			// 			// Project
			// 			project.projectId = projectId
			// 			project.tokenDetail.tokenAddress = token
			// 			project.tokenDetail.price.value = tokenPrice
			// 			project.tokenDetail.amountToBeRaised = tokenPrice * hardCap
			// 			project.projectDetail.minInvestment = minInvestment
			// 			project.projectDetail.softCap = softCap
			// 			project.projectDetail.hardCap = hardCap
			// 			project.projectDetail.lockupPeriod.months = lockupDurationInMonths
			// 			project.startDate = startTime
			// 			project.endDate = endTime
			// 			project.fees.platformFee = platformFee
			// 			project.status.phase = constant.PROJECT.PHASES[2]
			// 			project.status.blockchain = constant.PROJECT.BLOCKCHAIN_STATUS[1]
			// 			await project.save({ session })

			// 			// Token owner history
			// 			const tokenOwnerHistoryInputs: I_Token_Owner_History = {
			// 				_project,
			// 				_user: project._user._id.toString(),
			// 				userType: project._user.userType,
			// 				projectId,
			// 				totalQuantity: hardCap,
			// 				availableQuantity: hardCap,
			// 			}

			// 			// notification data extract
			// 			const projectDetails = {
			// 				projectId: project._id,
			// 				title: project.projectDetail.name,
			// 				tokenName: project.tokenDetail.name,
			// 				description: project.projectDetail.description,
			// 				softCapAmount: project.projectDetail.softCap,
			// 				userId: project._user,
			// 				startDate: project.startDate,
			// 				// minimumAmount: project.minAmount
			// 			}

			// 			// Token Owner
			// 			const tokenOwnerFilter = {
			// 				_project,
			// 				_user: project._user._id.toString(),
			// 			}
			// 			const tokenOwner = await App.Models.TokenOwner.findOne(tokenOwnerFilter)
			// 			if (tokenOwner) {
			// 				tokenOwner.totalQuantity += hardCap
			// 				tokenOwner.availableQuantity += hardCap
			// 				if (tokenOwner.availableQuantity > 0) {
			// 					tokenOwner.isActive = true
			// 				}
			// 				const newTokenOwner = await tokenOwner.save({ session })

			// 				tokenOwnerHistoryInputs._tokenOwner = newTokenOwner._id

			// 				// Token List
			// 				const tokenList = await App.Models.TokenList({
			// 					_tokenOwner: tokenOwner._id,
			// 				})
			// 				if (tokenList) {
			// 					tokenList._project = _project
			// 					tokenList._user = project._user._id
			// 					tokenList.userType = project._user.userType
			// 					tokenList.projectId = projectId
			// 					tokenList.projectId = projectId
			// 					tokenList.totalListQuantity += hardCap
			// 					tokenList.onListQuantity += hardCap
			// 					if (tokenList.onListQuantity > 0) {
			// 						tokenList.isActive = true
			// 					}
			// 					await tokenList.save({ session })
			// 				} else {
			// 					const tokenListInputs: I_Token_List = {
			// 						_tokenOwner: tokenOwner._id,
			// 						_project,
			// 						_user: project._user._id,
			// 						userType: project._user.userType,
			// 						projectId,
			// 						totalListQuantity: hardCap,
			// 						onListQuantity: hardCap,
			// 						isActive: hardCap > 0 ? true : false,
			// 					}
			// 					await App.Models.TokenList.create([tokenListInputs], {
			// 						session,
			// 					})
			// 				}
			// 			} else {
			// 				const tokenOwnerInputs: I_Token_Owner = {
			// 					_project,
			// 					_user: project._user._id,
			// 					userType: project._user.userType,
			// 					projectId,
			// 					totalQuantity: hardCap,
			// 					availableQuantity: hardCap,
			// 					isActive: hardCap > 0 ? true : false,
			// 				}
			// 				let newTokenOwner = await App.Models.TokenOwner.create(
			// 					[tokenOwnerInputs],
			// 					{
			// 						session,
			// 					}
			// 				)
			// 				newTokenOwner = newTokenOwner[0]

			// 				tokenOwnerHistoryInputs._tokenOwner = newTokenOwner._id

			// 				// Token List
			// 				const tokenListInputs: I_Token_List = {
			// 					_tokenOwner: newTokenOwner._id,
			// 					_project,
			// 					_user: project._user._id,
			// 					userType: project._user.userType,
			// 					projectId,
			// 					totalListQuantity: hardCap,
			// 					onListQuantity: hardCap,
			// 					isActive: hardCap > 0 ? true : false,
			// 				}
			// 				await App.Models.TokenList.create([tokenListInputs], {
			// 					session,
			// 				})
			// 			}

			// 			await App.Models.TokenOwnerHistory.create([tokenOwnerHistoryInputs], {
			// 				session,
			// 			})

			// 			// Transaction
			// 			const transaction: I_Transaction = {
			// 				_project: project._id,
			// 				_user: project._user._id,
			// 				userType: project._user.userType,
			// 				type: constant.TRANSACTION.TYPES[0],
			// 				fees: {
			// 					platformFee,
			// 				},
			// 				feeAmount,
			// 				status: constant.TRANSACTION.STATUS[1],
			// 				txnHash: transactionHash,
			// 			}
			// 			await App.Models.Transaction.create([transaction], { session })

			// 			const startDate = project.startDate
			// 			const formattedDate = `${String(startDate.getDate()).padStart(
			// 				2,
			// 				'0'
			// 			)}-${String(startDate.getMonth() + 1).padStart(
			// 				2,
			// 				'0'
			// 			)}-${startDate.getFullYear()}`
			// 			try {
			// 				const investors = await App.Models.User.find({
			// 					userType: 'investor',
			// 				}).lean()
			// 				if (investors.length > 0) {
			// 					const notificationPromises = investors.map((investor) => {
			// 						const notification = new App.Models.Notification({
			// 							title: {
			// 								en: App.Notification[
			// 									constant.LANGUAGE[0]
			// 								].Investor.Project.NewProject.Title(),
			// 								ja: App.Notification[
			// 									constant.LANGUAGE[1]
			// 								].Investor.Project.NewProject.Title(),
			// 							},
			// 							description: {
			// 								en: App.Notification[
			// 									constant.LANGUAGE[0]
			// 								].Investor.Project.NewProject.Description({
			// 									title: projectDetails.title,
			// 								}),
			// 								ja: App.Notification[
			// 									constant.LANGUAGE[1]
			// 								].Investor.Project.NewProject.Description({
			// 									title: projectDetails.title,
			// 								}),
			// 							},
			// 							_user: investor._id,
			// 						})
			// 						return notification.save()
			// 					})
			// 					await Promise.all(notificationPromises)
			// 					const emailPromises = investors.map((investor) => {
			// 						return sendMail(
			// 							investor.email,
			// 							constant.EMAIL_TEMPLATE_VARIABLES.NEW_INVESTMENT.SUBJECT[
			// 								investor.language
			// 							],
			// 							constant.EMAIL_TEMPLATE_VARIABLES.NEW_INVESTMENT.TEMPLATE,
			// 							{
			// 								investorName: investor.investor.fullName,
			// 								platformName: 'Token World',
			// 								projectName: projectDetails.title,
			// 								tokenName: projectDetails.tokenName,
			// 								startDate: formattedDate,
			// 								description: projectDetails.description,
			// 								minInvestment: projectDetails.softCapAmount,
			// 								message:
			// 									App.Message[
			// 										investor.language
			// 									].Api.Project.ProjectOpportunity.Success.ProjectOpportunitySuccess(),
			// 							},
			// 							investor.language
			// 						)
			// 					})
			// 					await Promise.all(emailPromises)
			// 				}
			// 			} catch (error) {
			// 				Logger.error(error.message)
			// 			}
			// 			// notification logic end
			// 			await session.commitTransaction()
			// 			session.endSession()
			// 		} catch (error) {
			// 			Logger.error(error)
			// 			await session.abortTransaction()
			// 			session.endSession()
			// 		} finally {
			// 			session.endSession()
			// 		}
			// 	}
			// }
		}
	} catch (error) {
		Logger.error(error)
		return error
	}
}
