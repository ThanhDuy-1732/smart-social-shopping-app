import Image from "next/image";
import Link from "next/link";
import { CommunityPostCard } from "@/components/community-post-card";
import { listFeed } from "@/modules/social/queries";
import { optionalActor } from "@/server/optional-actor";

const topics = [
  { name: "Du lịch", search: "du lịch" },
  { name: "Góc làm việc", search: "góc làm việc" },
  { name: "Chăm sóc bản thân", search: "chăm sóc bản thân" },
];

export default async function Home() {
  const actor = await optionalActor();
  const { items } = await listFeed(actor, { limit: 3 });

  return (
    <div className="d-surface">
      <section className="d-home-hero">
        <div className="d-home-copy">
          <p className="d-mono">Mua sắm cùng cộng đồng</p>
          <h1>
            Món hay
            <br />
            từ người
            <br />
            đã dùng.
          </h1>
          <p className="d-sub">
            Đọc trải nghiệm, xem món đồ trong đời thật và chọn thứ hợp với bạn.
          </p>
          <div className="d-home-actions">
            <Link className="d-cta" href="/feed">
              Khám phá cộng đồng
            </Link>
            <Link className="d-ghost" href="/search">
              Xem sản phẩm
            </Link>
          </div>
        </div>

        <figure className="d-home-photo">
          <div className="d-home-photo-frame">
            <Image
              src="/brand/weekend.webp"
              alt="Nhóm bạn đi chơi ở Đà Lạt với ba lô và bình giữ nhiệt"
              fill
              sizes="(max-width: 760px) 100vw, 560px"
              preload
            />
          </div>
          <span className="d-sticker">Đà Lạt, 2 ngày</span>
          <Link
            className="d-photo-ticket"
            href="/discover?q=Du+lịch+Đà+Lạt+2+ngày"
          >
            <span>
              <small>Gợi ý theo chuyến đi</small>
              <strong>Đi Đà Lạt mang gì?</strong>
            </span>
            <b>Xem gợi ý</b>
          </Link>
        </figure>
      </section>

      <section className="d-home-feed" aria-labelledby="latest-posts">
        <div className="d-sec-head">
          <h2 id="latest-posts">Cộng đồng đang chia sẻ</h2>
          <Link href="/feed">Xem bảng tin</Link>
        </div>
        <div className="d-tags d-home-topics">
          {topics.map((topic) => (
            <Link
              key={topic.search}
              href={`/feed?q=${encodeURIComponent(topic.search)}`}
            >
              {topic.name}
            </Link>
          ))}
        </div>
        {items.length ? (
          <div className="d-cards">
            {items.map((post) => (
              <CommunityPostCard
                key={post.id}
                post={post}
                signedIn={Boolean(actor)}
              />
            ))}
          </div>
        ) : (
          <div className="d-empty">
            <h2>Chia sẻ món bạn đang dùng</h2>
            <p>
              Đăng một ảnh, video hoặc vài dòng trải nghiệm về món đồ bạn thích.
            </p>
            <p className="d-more">
              <Link href={actor ? "/posts/new" : "/register"}>
                Viết bài chia sẻ
              </Link>
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
