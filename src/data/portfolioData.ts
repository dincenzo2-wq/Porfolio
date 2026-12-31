import reelSaigonNeon from '../assets/images/reel_saigon_neon_1794581940924.webp';
import reelHighlandMist from '../assets/images/reel_highland_mist_1794581940559.webp';
import reelMonochromeStage from '../assets/images/reel_monochrome_stage_1794581942937.webp';
import reelDesertSilhouette from '../assets/images/reel_desert_silhouette_1794581941944.webp';
import projectAtelierGlass from '../assets/images/project_atelier_glass_1794581943445.webp';
import directorPortrait from '../assets/images/director_portrait_1794581943181.webp';
import frameCrimsonStage from '../assets/images/frame_crimson_stage_1794594695664.webp';
import frameDuskMotion from '../assets/images/frame_dusk_motion_1794594695412.webp';
import frameTwilightSmile from '../assets/images/frame_twilight_smile_1794594694410.webp';
import frameAmberProfile from '../assets/images/frame_amber_profile_1794594695410.webp';
import frameDoorwaySunbeam from '../assets/images/frame_doorway_sunbeam_1794594695283.webp';

import type {
  AgencyServiceItem,
  EducationItem,
  ExperienceItem,
  PortfolioProject,
  ProjectCategory,
  SoftwareToolItem,
} from '../types/portfolio';

export const ARTIST_PROFILE = {
  fullName: 'TRẦN QUỐC VINH',
  shortMark: 'Quốc Vinh',
  roleTitle: 'VIDEOGRAPHER · VIDEO EDITOR',
  location: 'TP. Hồ Chí Minh',
  portraitUrl: directorPortrait,
  positioning:
    'Quay sự kiện, studio cưới và video thương hiệu ở TP.HCM. Cũng nhận source dựng từ xa cho agency và creator.',
  bioDetail:
    'Mình quay bằng Sony ZV-E1 với gimbal DJI RS 3 — bộ máy gọn để luồn được trong tiệc cưới và sân khấu chật mà không làm phiền khách. Dựng thì ngồi với DaVinci Resolve và Premiere, cắt theo nhịp nhạc trước rồi mới tới màu. Quay trực tiếp tại TP.HCM, hoặc bạn gửi source, mình dựng từ xa và gửi bản nháp để duyệt mạch trước khi chốt.',
  email: 'dincenzo2@gmail.com',
  phone: '',
  zalo: '',
  telegram: '@quocvinhfilm',
  behance: 'behance.net/quocvinhfilm',
  vimeo: 'vimeo.com/quocvinhfilm',
};

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Tất cả',
  'TVC',
  'Social 9:16',
  'Motion',
  'Event Recap',
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'commercial-sample',
    title: 'Phim giới thiệu sản phẩm',
    clientOrAgency: 'Dự án mẫu',
    category: 'TVC',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-8',
    year: '2025',
    duration: '00:45',
    deliverableRole: 'Quay phim & Dựng phim',
    coverImage: reelSaigonNeon,
    videoUrl: '/videos/dem-khong-ngu.mp4',
    galleryImages: [reelSaigonNeon, frameCrimsonStage, frameAmberProfile],
    agencyBrief:
      'Quay và dựng video ra mắt sản phẩm, cắt nhịp gọn theo ánh sáng hiện trường.',
  },
  {
    id: 'social-vertical-sample-1',
    title: 'Đô thị buổi chiều',
    clientOrAgency: 'Dự án mẫu',
    category: 'Social 9:16',
    aspectRatio: '9:16',
    gridSpan: 'col-span-12 sm:col-span-6 md:col-span-4',
    year: '2025',
    duration: '00:30',
    deliverableRole: 'Dựng phim 9:16',
    coverImage: reelDesertSilhouette,
    videoUrl: '/videos/chuyen-xe-cuoi-ngay.mp4',
    galleryImages: [reelDesertSilhouette, frameDuskMotion, frameDoorwaySunbeam],
    agencyBrief:
      'Dựng video dọc cho TikTok và Reels, giữ nhịp chuyển cảnh gọn.',
  },
  {
    id: 'social-vertical-sample-2',
    title: 'Nhịp phố',
    clientOrAgency: 'Dự án mẫu',
    category: 'Social 9:16',
    aspectRatio: '9:16',
    gridSpan: 'col-span-12 sm:col-span-6 md:col-span-4',
    year: '2025',
    duration: '00:25',
    deliverableRole: 'Dựng phim 9:16',
    coverImage: reelMonochromeStage,
    videoUrl: '/videos/nhip-be-tong.mp4',
    galleryImages: [reelMonochromeStage, frameCrimsonStage, reelSaigonNeon],
    agencyBrief:
      'Dựng theo nhịp nhạc, cắt chuyển đúng beat cho video ngắn.',
  },
  {
    id: 'atelier-sample',
    title: 'Thủ công ánh sáng',
    clientOrAgency: 'Dự án mẫu',
    category: 'TVC',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-8',
    year: '2025',
    duration: '01:15',
    deliverableRole: 'Quay phim & Dựng phim',
    coverImage: projectAtelierGlass,
    videoUrl: '/videos/thuy-tinh-nang-chieu.mp4',
    galleryImages: [projectAtelierGlass, frameAmberProfile, frameDoorwaySunbeam],
    agencyBrief:
      'Cận cảnh sản phẩm với ánh sáng tự nhiên và lia máy chậm.',
  },
  {
    id: 'motion-sample',
    title: 'Gói đồ họa chuyển động',
    clientOrAgency: 'Dự án mẫu',
    category: 'Motion',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-6',
    year: '2024',
    duration: '00:40',
    deliverableRole: 'Motion Graphics 2D',
    coverImage: frameDuskMotion,
    videoUrl: '/videos/dusk-motion.mp4',
    agencyBrief:
      'Bộ intro, outro, lower-thirds và chữ động cho sự kiện trực tuyến.',
  },
  {
    id: 'event-recap-sample',
    title: 'Recap sự kiện sân khấu',
    clientOrAgency: 'Dự án mẫu',
    category: 'Event Recap',
    aspectRatio: '16:9',
    gridSpan: 'col-span-12 md:col-span-8',
    year: '2024',
    duration: '01:45',
    deliverableRole: 'Dựng Recap sân khấu & Audio Sync',
    coverImage: frameCrimsonStage,
    videoUrl: '/videos/crimson-stage.mp4',
    agencyBrief:
      'Ghi hình đa góc máy và dựng recap, đồng bộ âm thanh sân khấu.',
  },
];

export const AGENCY_SERVICES: AgencyServiceItem[] = [
  {
    id: 'service-shoot',
    index: '01',
    title: 'Chỉ Quay phim',
    tagline: 'Nhận theo buổi hoặc ngày, bàn giao đủ source',
    description:
      'Mình tới quay tại TP.HCM với Sony ZV-E1, gimbal DJI RS 3 và micro không dây đôi. Hợp khi bạn đã có ekip dựng riêng và chỉ thiếu người cầm máy.',
    deliverables: [
      'Quay sự kiện, sản phẩm, phỏng vấn & video ngắn',
      'Setup máy quay, gimbal chống rung & micro không dây',
      'Bàn giao toàn bộ source gốc phân loại theo cảnh',
      'Phối hợp theo kịch bản hoặc ekip có sẵn',
    ],
    timeline: 'Theo lịch thống nhất',
    startingPrice: 'Báo giá theo buổi',
    sampleImages: [reelSaigonNeon, projectAtelierGlass],
  },
  {
    id: 'service-edit',
    index: '02',
    title: 'Chỉ Dựng phim (Remote)',
    tagline: 'Nhận source từ xa, dựng chắc nhịp',
    description:
      'Bạn gửi source qua Drive, mình dựng và gửi bản nháp để duyệt mạch trước. Đã dựng nhiều video dọc 9:16 cho TikTok/Reels nên nhịp cắt và phụ đề sẽ theo đúng thói quen xem trên điện thoại.',
    deliverables: [
      'Gửi bản dựng nháp (Offline cut) để duyệt mạch trước',
      'Dựng nhịp, ghép nhạc, SFX & phụ đề rõ ràng',
      'Xuất file chuẩn ngang (YouTube) & dọc (TikTok/Reels)',
      'Chỉnh sửa theo góp ý thực tế đến khi chốt bản cuối',
    ],
    timeline: 'Theo tiến độ thống nhất',
    startingPrice: 'Báo giá theo độ dài',
    sampleImages: [reelDesertSilhouette, reelMonochromeStage],
  },
  {
    id: 'service-full',
    index: '03',
    title: 'Quay & Dựng trọn gói',
    tagline: 'Một đầu mối từ lúc bấm máy đến file thành phẩm',
    description:
      'Một mình mình lo từ shotlist, đi quay tới dựng xong file cuối. Đỡ phải giải thích lại ý tưởng qua nhiều người, và lúc dựng mình nhớ rõ cảnh nào quay để làm gì.',
    deliverables: [
      'Tư vấn góc quay & lên danh sách cảnh quay (Shotlist)',
      'Ghi hình trực tiếp với bộ máy, gimbal & micro đầy đủ',
      'Dựng hoàn thiện, ghép nhạc, motion text & chỉnh màu',
      'Bàn giao 1 bản Master 4K kèm bản cắt dọc cho mạng xã hội',
    ],
    timeline: 'Theo tiến độ thống nhất',
    startingPrice: 'Báo giá theo dự án',
    sampleImages: [frameCrimsonStage, reelHighlandMist],
  },
];

export const STUDIO_SOFTWARE_TOOLS: SoftwareToolItem[] = [
  {
    id: 'davinci',
    name: 'DaVinci Resolve Studio',
    shortName: 'DaVinci',
    discipline: 'Chỉnh màu & Dựng phim',
    brandColor: '#E63946',
    bgColor: '#FFF5F5',
    borderColor: '#FED7D7',
  },
  {
    id: 'after-effects',
    name: 'Adobe After Effects',
    shortName: 'Ae',
    discipline: 'Motion Graphics & VFX',
    brandColor: '#9999FF',
    bgColor: '#F5F5FF',
    borderColor: '#E2E2FE',
  },
  {
    id: 'photoshop',
    name: 'Adobe Photoshop',
    shortName: 'Ps',
    discipline: 'Key Visual & Retouching',
    brandColor: '#31A8FF',
    bgColor: '#F0F9FF',
    borderColor: '#BAE6FD',
  },
  {
    id: 'illustrator',
    name: 'Adobe Illustrator',
    shortName: 'Ai',
    discipline: 'Vector Assets & Typography',
    brandColor: '#FF9A00',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  {
    id: 'capcut',
    name: 'CapCut Desktop / Pro',
    shortName: 'CapCut',
    discipline: 'Dựng video ngắn 9:16',
    brandColor: '#00C896',
    bgColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
];

export const EXPERIENCE_MILESTONES: ExperienceItem[] = [
  {
    id: 'exp-current',
    period: '2024 – Nay',
    role: 'Videographer & Video Editor (Freelance)',
    companyOrClients: 'Thương hiệu, Agency & Khách hàng tại TP.HCM',
    scope: 'Nhận quay trực tiếp và dựng video sự kiện, doanh nghiệp, sản phẩm và chuỗi video ngắn 9:16 cho mạng xã hội.',
  },
  {
    id: 'exp-studio09',
    period: '2022 – 2024',
    role: 'Quay phim & Dựng phim · Studio 09',
    companyOrClients: 'Studio 09 Production',
    scope: 'Tham gia quay hiện trường, quản lý source đa máy và dựng hoàn thiện các dự án quảng cáo, sự kiện và phóng sự.',
  },
  {
    id: 'exp-producer',
    period: '2020 – 2022',
    role: 'Video Editor & Content Videographer',
    companyOrClients: 'Digital Media Agency',
    scope: 'Quay dựng trọn gói video truyền thông mạng xã hội, setup ánh sáng cơ bản và bàn giao bản dựng theo tiến độ đã thống nhất.',
  },
];

export const EDUCATION_MILESTONES: EducationItem[] = [
  {
    id: 'edu-bachelor',
    period: '2018 – 2022',
    degree: 'Cử nhân Thiết kế Đồ họa & Truyền thông Đa phương tiện',
    institution: 'Chuyên ngành Thiết kế & Truyền thông',
    description: 'Nền tảng bố cục khung hình, nhịp điệu cắt dựng thị giác và tư duy kể chuyện thương mại.',
  },
  {
    id: 'edu-cert',
    period: '2022',
    degree: 'Chứng chỉ Chuyên nghiệp DaVinci Resolve Colorist',
    institution: 'Blackmagic Design Certified Training',
    description: 'Thực hành Color Management, ACES workflow và cân chỉnh màu sắc trên DaVinci Resolve.',
  },
];
