import { Request, Response } from 'express';

const GetActivity = async (req: Request, res: Response) => {
    try {
        // For now, return empty activity list
        const mockActivity = {
            isSuccess: true,
            data: [],
            message: "Activity fetched successfully"
        };
        
        return res.success(mockActivity);
    } catch (error) {
        return res.internalServerError({ 
            isSuccess: false,
            error: error.message,
            message: "Error fetching activity"
        });
    }
}

export default GetActivity;