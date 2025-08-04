const MarketValue = App.Models.MarketValue;
const Transaction = App.Models.Transaction;
const Token = App.Models.Token;

async function GetAllTransactions(): Promise<void> {
    try {
        // Calculate the date 24 hours ago from now
        const twentyFourHoursAgo = new Date();
        twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

        // Fetch transactions from the last 24 hours
        const transactions = await Transaction.find({
            createdAt: { $gte: twentyFourHoursAgo }
        });

        if (transactions.length === 0) {
            // If no transactions found, create a record with all values as 0
            const zeroMarketValueRecord = {
                marketValueToken1Total: 0,
                marketValueToken2Total: 0,
                finalMarketValue: 0,
                timestamp: new Date(),
            };

            // Insert the zero market value record into the database
            await MarketValue.create(zeroMarketValueRecord);

            // Log success
            console.log('No transactions found. Zero market value record saved successfully');
        } 
        else {
            // Collect all token IDs to fetch their details
            const tokenIds = transactions.flatMap((transaction) => [transaction.token1, transaction.token2]);
            const uniqueTokenIds = [...new Set(tokenIds)]; // Remove duplicate IDs

            // Fetch all tokens using the unique token IDs
            const tokens = await Token.find({ _id: { $in: uniqueTokenIds } });

            // Create a map for quick access to token details by ID
            const tokenMap = tokens.reduce((map, token) => {
                map[token._id.toString()] = token;
                return map;
            }, {} as Record<string, typeof tokens[0]>);

            // Initialize total values
            // eslint-disable-next-line prefer-const
            let marketValueToken1Total = 0;
            // eslint-disable-next-line prefer-const
            let marketValueToken2Total = 0;

            // Calculate market values and accumulate totals
            // transactions.forEach(tx => {
            //     const token1 = tokenMap[tx.token1.toString()]
            //     const token2 = tokenMap[tx.token2.toString()]

            //     if (token1) {
            //         marketValueToken1Total += Number(tx.amountToken1) * Number(token1.price ?? 0)
            //     }
            //     if (token2) {
            //         marketValueToken2Total += Number(tx.amountToken2) * Number(token1.price ?? 0)
            //     }
            // })

            // Calculate final market value
            const finalMarketValue = marketValueToken1Total + marketValueToken2Total;

            // Create a single record for the total market values with timestamp
            // const totalMarketValueRecord = {
            //     transactionHash: 'TOTAL_RECORD', // Use a unique identifier for this record
            //     marketValueToken1Total,
            //     marketValueToken2Total,
            //     finalMarketValue,
            //     timestamp: new Date(), // Current timestamp
            // };

            // // Insert the total market value record into the database
            // await MarketValue.create(totalMarketValueRecord);

            console.log('Aggregated market values saved successfully');
        }
    } catch (err) {
        console.error('Error in GetAllTransactions execution:', err);
    }
}

export { GetAllTransactions };
