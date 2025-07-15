 /**
  * 틀린그림찾기 게임 - Orientation Detection 모듈
  * 브라우저별 Screen Orientation API 지원 여부를 감지합니다.
  * 
  * @author Shrimp Task Manager
  * @version 1.0.0
  */
 
 export class OrientationDetection {
   /**
    * Screen Orientation API 지원 여부 확인
    * @returns {boolean} 지원 여부
    */
   static checkOrientationSupport() {
     try {
       // Screen Orientation API 지원 확인
       const isSupported = !!(screen && screen.orientation && screen.orientation.lock);
       
       // 브라우저별 상세 지원 정보 수집
       const supportInfo = OrientationDetection.getBrowserSupportInfo();
       
       console.log('🔄 Orientation API 지원 상태:', {
         screenOrientation: !!screen.orientation,
         lockFunction: !!(screen.orientation && screen.orientation.lock),
         isSupported: isSupported,
         browser: supportInfo.browser,
         supportLevel: supportInfo.supportLevel,
         fallbackMethod: supportInfo.fallbackMethod
       });
       
       return isSupported;
       
     } catch (error) {
       console.error('❌ Orientation API 지원 체크 오류:', error);
       return false;
     }
   }
   
   /**
    * 브라우저별 상세 지원 정보 수집
    * @returns {Object} 브라우저 지원 정보 객체
    */
   static getBrowserSupportInfo() {
     const userAgent = navigator.userAgent;
     const vendor = navigator.vendor || '';
     const isSupported = OrientationDetection.checkOrientationSupport();
     
     // 브라우저 및 플랫폼 감지
     const browserInfo = {
       isIOS: /iPad|iPhone|iPod/.test(userAgent),
       isSafari: /Safari/.test(userAgent) && /Apple Computer/.test(vendor),
       isChrome: /Chrome/.test(userAgent) && /Google Inc/.test(vendor),
       isFirefox: /Firefox/.test(userAgent),
       isEdge: /Edg/.test(userAgent),
       isSamsung: /SamsungBrowser/.test(userAgent),
       isAndroid: /Android/.test(userAgent),
       isWebView: /wv|WebView/.test(userAgent)
     };
     
     let browser = 'Unknown';
     let supportLevel = 'none';
     let fallbackMethod = 'css-only';
     
     // iOS Safari 감지 및 지원 정보
     if (browserInfo.isIOS && browserInfo.isSafari) {
       browser = 'iOS Safari';
       // iOS 13+ 에서 제한적 지원, 하지만 사용자 제스처 필요
       supportLevel = 'limited';
       fallbackMethod = 'orientationchange-event';
     }
     // Android Chrome 감지
     else if (browserInfo.isAndroid && browserInfo.isChrome) {
       browser = 'Android Chrome';
       // Chrome 38+ 에서 Screen Orientation API 지원
       supportLevel = isSupported ? 'full' : 'partial';
       fallbackMethod = isSupported ? 'screen-orientation-api' : 'orientationchange-event';
     }
     // Samsung Internet 감지
     else if (browserInfo.isSamsung) {
       browser = 'Samsung Internet';
       // Samsung Internet 일부 버전에서 지원
       supportLevel = isSupported ? 'full' : 'partial';
       fallbackMethod = isSupported ? 'screen-orientation-api' : 'orientationchange-event';
     }
     // Firefox Mobile 감지
     else if (browserInfo.isFirefox && browserInfo.isAndroid) {
       browser = 'Firefox Mobile';
       supportLevel = isSupported ? 'full' : 'partial';
       fallbackMethod = 'orientationchange-event';
     }
     // Edge Mobile 감지
     else if (browserInfo.isEdge && (browserInfo.isAndroid || browserInfo.isIOS)) {
       browser = 'Edge Mobile';
       supportLevel = isSupported ? 'full' : 'partial';
       fallbackMethod = 'orientationchange-event';
     }
     // WebView 감지
     else if (browserInfo.isWebView) {
       browser = 'WebView';
       supportLevel = 'limited';
       fallbackMethod = 'css-media-query';
     }
     // 기타 모바일 브라우저
     else if (browserInfo.isAndroid || browserInfo.isIOS) {
       browser = 'Mobile Browser';
       supportLevel = isSupported ? 'partial' : 'none';
       fallbackMethod = 'css-media-query';
     }
     // 데스크탑 브라우저
     else {
       browser = 'Desktop Browser';
       supportLevel = isSupported ? 'full' : 'none';
       fallbackMethod = 'none';
     }
     
     return {
       browser,
       supportLevel,
       fallbackMethod,
       browserInfo
     };
   }
   
   /**
    * 모바일 기기 여부 확인
    * @returns {boolean} 모바일 기기 여부
    */
   static isMobileDevice() {
     const userAgent = navigator.userAgent;
     return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
   }
   
   /**
    * 태블릿 기기 여부 확인
    * @returns {boolean} 태블릿 기기 여부
    */
   static isTabletDevice() {
     const userAgent = navigator.userAgent;
     return /iPad|Android.+(?!Mobile)/i.test(userAgent);
   }
   
   /**
    * 현재 화면 방향 상태 확인
    * @returns {Object} 방향 상태 정보
    */
   static getCurrentOrientation() {
     let angle = 0;
     let isLandscape = false;
     
     // Screen Orientation API 사용 (우선순위)
     if (screen && screen.orientation) {
       angle = screen.orientation.angle;
       isLandscape = screen.orientation.type.includes('landscape');
     }
     // 레거시 orientation 속성 사용
     else if (window.orientation !== undefined) {
       angle = window.orientation;
       isLandscape = Math.abs(angle) === 90;
     }
     // CSS 미디어쿼리 사용 (최후 수단)
     else {
       isLandscape = window.matchMedia('(orientation: landscape)').matches;
     }
     
     return {
       angle,
       isLandscape,
       isPortrait: !isLandscape
     };
   }
 }
 
 // 전역 접근 가능하도록 설정
 if (typeof window !== 'undefined') {
   window.OrientationDetection = OrientationDetection;
 }
 
