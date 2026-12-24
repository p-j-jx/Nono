import { useEffect, useRef, useState } from "react";
import { Download, ImagePlus } from "lucide-react";
import { toast } from "sonner";
export function PhotoDesk({ sku }: { sku: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, set] = useState<ImageBitmap | null>(null),
    [size, resize] = useState(1600),
    [padding, inset] = useState(5),
    [color, paint] = useState("#ffffff");
  useEffect(() => () => image?.close(), [image]);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx || !image) return;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);
    const ratio =
      (size * (1 - padding / 50)) / Math.max(image.width, image.height);
    const w = image.width * ratio,
      h = image.height * ratio;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, (size - w) / 2, (size - h) / 2, w, h);
  }, [image, size, padding, color]);
  async function load(file?: File) {
    if (!file) return;
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 15 * 1024 * 1024
    )
      return toast.error("请选择 15 MB 以内的 JPG、PNG 或 WebP");
    try {
      set(await createImageBitmap(file));
    } catch {
      toast.error("图片读取失败");
    }
  }
  return (
    <div className="columns work">
      <section className="panel">
        <h2>方形商品图</h2>
        <p>
          在本机等比缩放，补齐画布和透明区域，保留原图背景。原图不会上传或保存。
        </p>
        <label
          className="dropzone"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void load(e.dataTransfer.files[0]);
          }}
        >
          <ImagePlus />
          拖入图片或点击选择
          <input
            type="file"
            hidden
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void load(e.target.files?.[0])}
          />
        </label>
        <div className="inputs">
          <label>
            输出尺寸
            <select value={size} onChange={(e) => resize(+e.target.value)}>
              {[800, 1200, 1600, 2000].map((v) => (
                <option key={v} value={v}>
                  {v} × {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            补边颜色
            <input
              type="color"
              value={color}
              onChange={(e) => paint(e.target.value)}
              style={{ height: 44, padding: 3 }}
            />
          </label>
        </div>
        <label>
          单侧留白 {padding}%
          <input
            type="range"
            min={0}
            max={30}
            value={padding}
            onChange={(e) => inset(+e.target.value)}
          />
        </label>
        <button
          disabled={!image}
          className="primary"
          onClick={() =>
            canvas.current?.toBlob(
              (blob) => {
                if (!blob) return;
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = (sku || "product") + "-" + size + ".jpg";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1500);
              },
              "image/jpeg",
              0.94,
            )
          }
        >
          <Download />
          下载 JPG
        </button>
      </section>
      <section className="panel">
        <h2>预览</h2>
        {image ? (
          <p>
            原图 {image.width} × {image.height}{" "}
            {Math.max(image.width, image.height) < size * (1 - padding / 50)
              ? "· 放大可能影响清晰度"
              : ""}
          </p>
        ) : (
          <p>选择商品图后查看效果</p>
        )}
        <canvas
          hidden={!image}
          ref={canvas}
          width={size}
          height={size}
          style={{ width: "100%", border: "1px solid #dedede" }}
        />
      </section>
    </div>
  );
}
