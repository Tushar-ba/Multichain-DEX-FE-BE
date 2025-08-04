import CreateToken from './create-token.controller'
import TokenDetailsToDisplay from './get-token'
import GetTokenGraph from './get-token-graph.controller'
import TokenKeyStats from './get-token-stats'
import GetAllTokens from './get-token.controller'
import socketEmit from './socket-emit'
import TokensAll from './tokens-all'
import GetTokens from './get-tokens.controller'
import GetTokenBalances from './get-token-balances.controller'

export default {
	CreateToken,
	GetAllTokens,
	TokensAll,
	TokenDetailsToDisplay,
	GetTokenGraph,
	TokenKeyStats,
	socketEmit,
	GetTokens,
	GetTokenBalances,
}
