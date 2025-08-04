import CreateUser from './create-user.controller'
import GetAllTransactions from './get-transaction.controller'
import GenerateQR from './geneate-qr.controller'
import EnableMultiFactor from './enable-multi-factor.controller'
import DisableMultiFactor from './disable-multi-factor.controller'
import VerifyMultiFactor from './verify-multi-factor.controller'
import RecoverMultiFactor from './recover-multi-factor.controller'
import MultiFactorWalletAddresses from './multi-factor-wallet-addresses.controller'
import UpdateToken from './update-token.controller'

export default {
	CreateUser,
	GetAllTransactions,
	GenerateQR,
	EnableMultiFactor,
	DisableMultiFactor,
	VerifyMultiFactor,
	RecoverMultiFactor,
	MultiFactorWalletAddresses,
	UpdateToken
}
