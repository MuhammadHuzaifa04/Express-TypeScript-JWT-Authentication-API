import { Request, Response, NextFunction } from 'express';
import User from '../models/user.model';
import { hashPassword, comparePassword, generateToken } from '../utils/helper';
import { HTTP_STATUS } from '../utils/httpStatus';
import { sendResponse } from '../utils/response';

/**
 * REGISTER USER
 * 201 → Created
 * 409 → Email already exists
 */
export const registerUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return next({
            message: 'User already exists',
            statusCode: HTTP_STATUS.CONFLICT, // 409
        });
    //   return sendResponse(
    //     res,
    //     HTTP_STATUS.CONFLICT, // 409
    //     'User already exists'
    //   );
    }

    const hashedPassword = await hashPassword(password);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    return sendResponse(
      res,
      HTTP_STATUS.CREATED, // 🔥 201
      'User registered successfully',
      { user }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * LOGIN USER
 * 200 → Success
 * 404 → Invalid credentials (as instructor wants)
 */
export const loginUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return sendResponse(
        res,
        HTTP_STATUS.NOT_FOUND, // 404
        'Invalid credentials'
      );
    }

    const isMatch = await comparePassword(password, user.password);

    if (!isMatch) {
      return sendResponse(
        res,
        HTTP_STATUS.NOT_FOUND, // 404
        'Invalid credentials'
      );
    }

    const token = generateToken({
      id: user._id,
      email: user.email,
    });

    // remove password before sending
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
    };

    return sendResponse(
      res,
      HTTP_STATUS.OK, // 200
      'Login successful',
      {
        user: userData,
        accessToken: token,
      }
    );
  } catch (error) {
    next(error);
  }
};
