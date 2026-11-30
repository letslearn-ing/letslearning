/** 播放量：一万以上写成“10.9 万次观看”。 */
export function viewsLabel(views: number): string {
  return views >= 10000 ? `${(views / 10000).toFixed(1)} 万次观看` : `${views} 次观看`;
}
