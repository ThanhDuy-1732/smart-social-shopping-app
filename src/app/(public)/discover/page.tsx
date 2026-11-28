import Link from "next/link";
import { headers } from "next/headers";
import { optionalActor } from "@/server/optional-actor";
import { discover } from "@/modules/discovery/service";
import { CatalogGrid } from "@/components/catalog-grid";
import { CommunityPostCard } from "@/components/community-post-card";
import { ShoppingListEditor } from "@/components/shopping-list-editor";
import { DomainError } from "@/modules/shared/types";

export const dynamic = "force-dynamic";

export default async function Discover({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; budget?: string }>;
}) {
  const q = await searchParams,
    actor = await optionalActor(),
    ip = ((await headers()).get("x-forwarded-for") ?? "")
      .split(",")[0]
      .trim();
  let result, error;
  try {
    if (q.q)
      result = await discover(
        actor,
        {
          query: q.q,
          budget: q.budget || undefined,
        },
        ip,
      );
  } catch (e) {
    if (!(e instanceof DomainError)) throw e;
    error = e.message;
  }

  return (
    <div className="d-surface">
      <section className="d-search-hero">
        <div className="d-hero-grid">
          <div>
            <p className="d-mono">Gợi ý theo nhu cầu</p>
            <h1>
              Bạn đang
              <br />
              chuẩn bị cho điều gì?
            </h1>
            <p className="d-sub">
              Thử “Tôi muốn đi Trung Quốc”, “góc làm việc” hoặc “chăm sóc da”.
            </p>
            <form className="d-discover-form" action="/discover">
              <label className="d-field">
                Nhu cầu của bạn
                <input
                  name="q"
                  defaultValue={q.q ?? ""}
                  minLength={3}
                  maxLength={300}
                  required
                  placeholder="Tôi muốn đi Trung Quốc"
                />
              </label>
              <label className="d-field">
                Ngân sách tối đa (₫)
                <input
                  name="budget"
                  defaultValue={q.budget ?? ""}
                  inputMode="numeric"
                  pattern="[0-9]{1,12}"
                />
              </label>
              <button type="submit">Tìm gợi ý</button>
            </form>
            <p className="d-mono d-discover-links">
              <Link href="/lists">Danh sách đã lưu</Link>
            </p>
            <div className="d-quick d-discover-examples">
              {[
                "Đi Đà Lạt 2 ngày",
                "Góc làm việc gọn",
                "Chăm sóc da mùa hanh",
              ].map((example) => (
                <Link
                  key={example}
                  href={`/discover?q=${encodeURIComponent(example)}`}
                >
                  {example}
                </Link>
              ))}
            </div>
          </div>

          <aside className="d-note">
            <span className="d-note-label">Cách mình gợi ý</span>
            <ul className="d-note-steps">
              <li>
                <b>1</b>
                <span>Tách nhu cầu thành các nhóm đồ cần chuẩn bị.</span>
              </li>
              <li>
                <b>2</b>
                <span>Ngân sách giới hạn giá của từng món được gợi ý.</span>
              </li>
              <li>
                <b>3</b>
                <span>Lưu thành danh sách để mang đi mua.</span>
              </li>
            </ul>
            <p className="d-note-empty">
              Gợi ý có thể sai; luôn kiểm tra lại trước khi mua.
            </p>
          </aside>
        </div>
      </section>

      <div className="d-discover-results">
        {error && (
          <p className="d-error" role="alert">
            {error}
          </p>
        )}

        {result && (
          <>
            <p className="d-notice-paper">{result.notice}</p>
            {result.question && (
              <p className="d-notice-paper">
                {result.question} Bạn có thể bổ sung vào ô nhu cầu.
              </p>
            )}

            {result.groups.map((group) => (
              <section className="d-group" key={group.title}>
                <div className="d-sec-head">
                  <h2>{group.title}</h2>
                  <p>{group.optional ? "tuỳ chọn" : "cân nhắc trước"}</p>
                </div>
                <p className="d-group-reason">{group.reason}</p>
                <div className="d-quick d-group-keywords">
                  {group.keywords.map((keyword) => (
                    <Link
                      key={keyword}
                      href={`/search?q=${encodeURIComponent(keyword)}`}
                    >
                      {keyword}
                    </Link>
                  ))}
                </div>
                {group.products.length ? (
                  <CatalogGrid items={group.products} />
                ) : (
                  <p className="d-group-empty">
                    Chưa có sản phẩm phù hợp đang bán. Bạn vẫn có thể lưu từ
                    khoá để chuẩn bị.
                  </p>
                )}
                {group.posts.length > 0 && (
                  <div className="d-cards d-group-posts">
                    {group.posts.map((post) => (
                      <CommunityPostCard
                        key={post.id}
                        post={post}
                        signedIn={Boolean(actor)}
                      />
                    ))}
                  </div>
                )}
              </section>
            ))}

            <section className="d-group">
              <div className="d-sec-head">
                <h2>Lưu thành danh sách chuẩn bị</h2>
                <p>mang đi mua</p>
              </div>
              <div className="d-slip">
                {actor ? (
                  <ShoppingListEditor
                    title={q.q?.slice(0, 120) ?? "Danh sách mới"}
                    items={result.groups
                      .flatMap((group) =>
                        group.keywords.map((keyword) => ({
                          label: keyword,
                          keyword,
                          checked: false,
                        })),
                      )
                      .slice(0, 40)}
                  />
                ) : (
                  <Link className="d-ghost" href="/login">
                    Đăng nhập để lưu danh sách
                  </Link>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
