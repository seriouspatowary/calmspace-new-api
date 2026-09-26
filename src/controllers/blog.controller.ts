import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import Article from "../models/Blog";

export const getBlogs = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { search } = req.query;

      const page = Math.max(Number(req.query.page) || 1, 1);
      const limit = 4;
      const skip = (page - 1) * limit;

      const filter: any = {};

      // Server-side search
      if (search && typeof search === "string") {
        filter.$or = [
          { title: { $regex: search, $options: "i" } },
          { author: { $regex: search, $options: "i" } },
          { designation: { $regex: search, $options: "i" } },
          { category: { $regex: search, $options: "i" } },
        ];
      }

      const [articles, total] = await Promise.all([
        Article.find(filter)
          .select("title author designation imgSrc createdAt category")
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit)
          .lean(),

        Article.countDocuments(filter),
      ]);

      res.status(200).json({
        status_code: 200,
        data: articles,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNextPage: page < Math.ceil(total / limit),
          hasPreviousPage: page > 1,
        },
      });
    } catch (error) {
      console.error("Error fetching Blogs:", error);

      res.status(500).json({
        status_code: 500,
        message: "Internal Server Error",
      });
    }
  }
);


export const getBlogById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const blog = await Article.findById(id).select(
      "title author designation imgSrc createdAt category content"
    );

    if (!blog) {
      res.status(404).json({
        status_code: 404,
        message: "Blog not found",
      });
      return;
    }

    res.status(200).json({
      status_code: 200,
      data: blog,
    });
  } catch (error) {
    console.error("Error in getBlogById:", error);

    res.status(500).json({
      status_code: 500,
      message: "Internal Server Error",
    });
  }
};

