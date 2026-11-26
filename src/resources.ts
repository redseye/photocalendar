// The A 次元傳送門 page (WBS 8.1): the client's names, descriptions and links
// from assets/A次元傳送門(資源連結)/電子日曆相關文字內容.docx. Edit them here;
// while a url is '', tapping its card shows 「連結尚未提供」.
//   image: the icon at the start of the card, from the same folder with the white
//          background made transparent (assets/resources/, 168x168)
//   note:  an optional line under the description, e.g. the handbook's password
import type { ImageRequireSource } from 'react-native';

export interface Resource {
  title: string;
  description: string;
  url: string;
  image: ImageRequireSource;
  note?: string;
}

export const RESOURCES: Resource[] = [
  {
    title: '耳朵去旅行',
    description: 'Podcast 七更｜聽見更多可能',
    url: 'https://www.beonesexhealth.com/sexai-podcast/',
    image: require('../assets/resources/podcast.png'),
  },
  {
    title: '腦洞補給站',
    description: '日曆使用手冊｜跟著指南，玩出更多可能',
    url: 'https://www.beonesexhealth.com/handbook/',
    image: require('../assets/resources/handbook.png'),
    note: '登入密碼：qcbj1qq712G0R5sT',
  },
  {
    title: 'PTP 練功場',
    description: '自己玩玩看 | 把探索帶回生活',
    url: 'https://www.beonesexhealth.com/anonymous-ptp-training-ground/',
    image: require('../assets/resources/ptp-practice.png'),
  },
  {
    title: '荷光新鮮事',
    description: 'Facebook 粉專｜看最新貼文與活動消息',
    url: 'https://www.facebook.com/beoneplace',
    image: require('../assets/resources/holight-news.png'),
  },
];
