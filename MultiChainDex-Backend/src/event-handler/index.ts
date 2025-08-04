import constant from '@core/constants'
import Erc20TokenCreatedHandler from './handlers/erc20-token-created.handler'
import ProjectListedHandler from './handlers/project-listed.handler'
import InvestmentMadeHandler from './handlers/investment-made.handler'
import MaticClaimedHandler from './handlers/matic-claimed.handler'
import TokenClaimedHandler from './handlers/token-claimed.handler'
import WithdrawMaticHandler from './handlers/withdraw-matic.handler'
import WithdrawTokenHandler from './handlers/withdraw-token.handler'

export default [
	{
		contract: {
			address: App.Config.CONTRACT.TOKEN.CONTRACT_ADDRESS,
			type: constant.BLOCKCHAIN.CONTRACT_TYPES[1],
		},
		eventHandler: Erc20TokenCreatedHandler,
		eventName: constant.BLOCKCHAIN.ICO.EVENT.ERC20_TOKEN_CREATED,
	},
	{
		contract: {
			address: App.Config.CONTRACT.ICO.CONTRACT_ADDRESS,
			type: constant.BLOCKCHAIN.CONTRACT_TYPES[0],
		},
		eventHandler: ProjectListedHandler,
		eventName: constant.BLOCKCHAIN.ICO.EVENT.PROJECT_LISTED,
	},
	{
		contract: {
			address: App.Config.CONTRACT.ICO.CONTRACT_ADDRESS,
			type: constant.BLOCKCHAIN.CONTRACT_TYPES[0],
		},
		eventHandler: InvestmentMadeHandler,
		eventName: constant.BLOCKCHAIN.ICO.EVENT.INVESTMENT_MADE,
	},
	{
		contract: {
			address: App.Config.CONTRACT.ICO.CONTRACT_ADDRESS,
			type: constant.BLOCKCHAIN.CONTRACT_TYPES[0],
		},
		eventHandler: MaticClaimedHandler,
		eventName: constant.BLOCKCHAIN.ICO.EVENT.MATIC_CLAIMED,
	},
	{
		contract: {
			address: App.Config.CONTRACT.ICO.CONTRACT_ADDRESS,
			type: constant.BLOCKCHAIN.CONTRACT_TYPES[0],
		},
		eventHandler: TokenClaimedHandler,
		eventName: constant.BLOCKCHAIN.ICO.EVENT.TOKEN_CLAIMED,
	},
	{
		contract: {
			address: App.Config.CONTRACT.ICO.CONTRACT_ADDRESS,
			type: constant.BLOCKCHAIN.CONTRACT_TYPES[0],
		},
		eventHandler: WithdrawMaticHandler,
		eventName: constant.BLOCKCHAIN.ICO.EVENT.WITHDRAW_MATIC,
	},
	{
		contract: {
			address: App.Config.CONTRACT.ICO.CONTRACT_ADDRESS,
			type: constant.BLOCKCHAIN.CONTRACT_TYPES[0],
		},
		eventHandler: WithdrawTokenHandler,
		eventName: constant.BLOCKCHAIN.ICO.EVENT.WITHDRAW_TOKEN,
	},
]
