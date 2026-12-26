import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbConnect';
import SubjectModel from '../../../models/subject';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const department = searchParams.get('department');
  const regulation = searchParams.get('regulation');

  try {
    await dbConnect();

    const filter: { department?: RegExp; regulation?: string } = {};
    if (department) {
      // Escape regex metacharacters before case-insensitive matching
      const escapedDept = department.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.department = new RegExp(`^${escapedDept}$`, 'i');
    }

    if (regulation) {
      filter.regulation = regulation;
    }

    // Return only lightweight fields needed for search & dropdowns
    const subjects = await SubjectModel.find(filter)
      .select("_id name code slug department semester regulation")
      .sort({ semester: 1, name: 1 })
      .lean();

    return NextResponse.json(subjects, {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=300, s-maxage=600, stale-while-revalidate=1200",
      },
    });
  } catch (error) {
    console.error("GET /api/subjects Error:", error);
    return NextResponse.json({ message: 'Error fetching subjects' }, { status: 500 });
  }
}
