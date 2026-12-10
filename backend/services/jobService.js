
const JobPosting = require('../models/JobModel');

const layTinDaDuyet = async ({ page = 1, limit = 10, keyword = '' } = {}) => {
  const currentPage = Math.max(Number(page) || 1, 1);
  const pageSize = Math.min(Math.max(Number(limit) || 10, 1), 100);

  const filter = {
    status: 'Approved'
  };

  const search = String(keyword || '').trim();

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { position: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
      { location: { $regex: escaped, $options: 'i' } }
    ];
  }

  const [jobs, total] = await Promise.all([
    JobPosting.find(filter)
      .populate('creator_id', 'email full_name company_name')
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageSize)
      .limit(pageSize),

    JobPosting.countDocuments(filter)
  ]);

  return {
    jobs,
    pagination: {
      page: currentPage,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize)
    }
  };
};

const layTinTheoNguoiDang = async (userId) => {
  return JobPosting.find({
    creator_id: userId
  }).sort({ createdAt: -1 });
};

const layTinTheoId = async (jobId) => {
  return JobPosting.findOne({
    _id: jobId,
    status: 'Approved'
  }).populate('creator_id', 'email full_name company_name');
};

module.exports = {
  layTinDaDuyet,
  layTinTheoNguoiDang,
  layTinTheoId
};
