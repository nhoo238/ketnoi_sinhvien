
import React from 'react';
import { Link } from 'react-router-dom';

const alumniFeatures = [
  {
    icon: '🤝',
    title: 'Kết nối các thế hệ',
    description:
      'Tạo cơ hội giao lưu, kết nối giữa sinh viên hiện tại và các anh chị cựu sinh viên.'
  },
  {
    icon: '💡',
    title: 'Chia sẻ kinh nghiệm',
    description:
      'Học hỏi những kinh nghiệm thực tế về học tập, kỹ năng và hành trình phát triển nghề nghiệp.'
  },
  {
    icon: '🚀',
    title: 'Mở rộng cơ hội',
    description:
      'Tiếp cận những cơ hội thực tập, việc làm và phát triển bản thân từ cộng đồng cựu sinh viên.'
  }
];

export default function AlumniListPage() {
  return (
    <div className="alumni-page">
      <section className="alumni-hero">
        <div className="alumni-hero-content">
          <span className="section-eyebrow">
            CỘNG ĐỒNG CỰU SINH VIÊN
          </span>

          <h1>
            Kết nối hôm nay,
            <br />
            <span>kiến tạo tương lai.</span>
          </h1>

          <p>
            Mỗi cựu sinh viên là một câu chuyện, một hành trình
            và một cơ hội để chúng ta cùng học hỏi, phát triển.
            Hãy kết nối để những giá trị tốt đẹp tiếp tục được lan tỏa.
          </p>

          <div className="alumni-hero-actions">
            <Link to="/community" className="primary-button">
              Khám phá cộng đồng <span>→</span>
            </Link>

            <Link to="/jobs" className="secondary-button">
              Tìm kiếm cơ hội
            </Link>
          </div>
        </div>

      </section>

      <section className="alumni-intro">
        <div>
          <span className="section-eyebrow">
            VỀ CỘNG ĐỒNG
          </span>

          <h2>
            Không chỉ là kết nối,
            <br />
            mà còn là sẻ chia.
          </h2>
        </div>

        <p>
          Alumni Connect xây dựng cầu nối giữa sinh viên,
          cựu sinh viên và nhà tuyển dụng. Đây là nơi mọi người
          có thể chia sẻ kiến thức, kinh nghiệm và những cơ hội
          nghề nghiệp hữu ích.
        </p>
      </section>

      <section className="alumni-benefits">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">
              GIÁ TRỊ CỘNG ĐỒNG
            </span>

            <h2>
              Cùng nhau tạo nên
              <br />
              những điều ý nghĩa
            </h2>

            <p>
              Những giá trị mà cộng đồng hướng đến.
            </p>
          </div>
        </div>

        <div className="alumni-benefits-grid">
          {alumniFeatures.map((feature, index) => (
            <article
              className={`alumni-benefit-card alumni-benefit-${index + 1}`}
              key={feature.title}
            >
              <div className="alumni-benefit-icon">
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="alumni-join">
        <div>
          <span className="section-eyebrow">
            HÀNH TRÌNH BẮT ĐẦU TỪ BẠN
          </span>

          <h2>
            Hãy trở thành một phần
            <br />
            của cộng đồng Alumni Connect!
          </h2>

          <p>
            Kết nối với mọi người, chia sẻ hành trình của bạn
            và cùng mở ra những cơ hội mới.
          </p>

          <Link to="/register" className="banner-button">
            Tham gia ngay <span>→</span>
          </Link>
        </div>

        <div className="alumni-join-decoration">
          🎓
        </div>
      </section>
    </div>
  );
}
