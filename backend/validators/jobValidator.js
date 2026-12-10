
const validateJob = (req, res, next) => {
  const requiredFields = [
    'title',
    'position',
    'description',
    'requirements',
    'job_type',
    'location',
    'application_method',
    'deadline'
  ];

  for (const field of requiredFields) {
    if (
      req.body[field] === undefined ||
      req.body[field] === null ||
      String(req.body[field]).trim() === ''
    ) {
      return res.status(400).json({
        message: `Vui lòng nhập trường ${field}.`
      });
    }
  }

  const allowedTypes = ['Internship', 'Full-time', 'Part-time'];

  if (!allowedTypes.includes(req.body.job_type)) {
    return res.status(400).json({
      message: 'Loại công việc không hợp lệ.'
    });
  }

  const deadline = new Date(req.body.deadline);

  if (Number.isNaN(deadline.getTime()) || deadline <= new Date()) {
    return res.status(400).json({
      message: 'Hạn ứng tuyển phải là ngày hợp lệ trong tương lai.'
    });
  }

  next();
};

module.exports = {
  validateJob
};
