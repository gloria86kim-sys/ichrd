import GalleryStage from "@/components/GalleryStage";
import gallery from "@/content/gallery.json";

export const metadata = {
  title: "갤러리",
  description: "창의인재개발연구소의 포럼, 학술대회, 워크숍 현장과 펴낸 책을 사진으로 만나보세요.",
};

export default function Gallery() {
  // 노출할 사진은 content/gallery.json 에서 관리합니다 (사진 파일은 public/images 폴더)
  return <GalleryStage images={gallery.images} />;
}
