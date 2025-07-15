 /**
  * 틀린그림찾기 게임 - Orientation Fallback 모듈
  * Screen Orientation API가 지원되지 않을 때 사용하는 폴백 메커니즘입니다.
  * 
  * @author Shrimp Task Manager
  * @version 1.0.0
  */
 
 import { OrientationDetection } from './orientation-detection.js';
 
 export class OrientationFallback {
   /**
    * 폴백 메커니즘 우선순위 설정
    * @param {Object} supportInfo 브라우저 지원 정보
    * @returns {Array} 폴백 메소드 우선순위 배열
    */
   static setupFallbackPriority(supportInfo) {
     let fallbackMethods = [];
     
     // 지원 수준에 따른 폴백 메서드 우선순위 설정
     switch (supportInfo.supportLevel) {
       case 'full':
         fallbackMethods = [
           'screen-orientation-api',
           'orientationchange-event',
           'css-media-query'
         ];
         break;
         
       case 'partial':
       case 'limited':
         fallbackMethods = [
           'orientationchange-event',
           'css-media-query',
           'visual-indicator'
         ];
         break;
         
       case 'none':
       default:
         fallbackMethods = [
           'css-media-query',
           'visual-indicator'
         ];
         break;
     }
     
     console.log('🔧 폴백 메소드 우선순위 설정:', {
       supportLevel: supportInfo.supportLevel,
       methods: fallbackMethods
     });
     
     return fallbackMethods;
   }
   
   /**
    * Screen Orientation API 사용 시도
    * @returns {Promise<boolean>} 성공 여부
    */
   static async tryScreenOrientationAPI() {
     try {
       if (!screen || !screen.orientation || !screen.orientation.lock) {
         console.log('🔄 Screen Orientation API 지원 안됨');
         return false;
       }
       
       console.log('🔄 Screen Orientation API 사용하여 가로모드 시도');
       
       // 가로모드 잠금 시도
       await screen.orientation.lock('landscape');
       
       console.log('✅ Screen Orientation API로 가로모드 잠금 성공');
       return true;
       
     } catch (error) {
       console.log('❌ Screen Orientation API 실패:', error.message);
       
       // 사용자 제스처가 필요한 경우의 오류
       if (error.name === 'NotAllowedError' || error.message.includes('user activation')) {
         console.log('⚠️ 사용자 제스처가 필요한 오류');
         return false;
       }
       
       return false;
     }
   }
   
   /**
    * OrientationChange 이벤트 기반 감지
    * @returns {Promise<boolean>} 성공 여부
    */
   static async tryOrientationChangeEvent() {
     return new Promise((resolve) => {
       console.log('🔄 OrientationChange 이벤트 기반 감지 시도');
       
       const checkOrientation = () => {
         const currentOrientation = OrientationDetection.getCurrentOrientation();
         
         if (currentOrientation.isLandscape) {
           console.log('✅ 사용자가 가로모드로 회전함');
           resolve(true);
         }
       };
       
       // 500ms마다 orientation 상태 확인
       const checkInterval = setInterval(() => {
         checkOrientation();
         
         if (OrientationDetection.getCurrentOrientation().isLandscape) {
           clearInterval(checkInterval);
         }
       }, 500);
       
       // 타임아웃 시 interval 정리
       setTimeout(() => {
         clearInterval(checkInterval);
         resolve(false);
       }, 10000);
     });
   }
   
   /**
    * CSS 미디어쿼리 기반 감지
    * @returns {boolean} 가로모드 여부
    */
   static tryCSSMediaQueryDetection() {
     // CSS 미디어쿼리로 현재 orientation 감지
     const isLandscapeByCSS = window.matchMedia('(orientation: landscape)').matches;
     
     if (isLandscapeByCSS) {
       console.log('✅ CSS 미디어쿼리로 가로모드 감지됨');
       return true;
     } else {
       console.log('📱 CSS 미디어쿼리: 세로모드 감지, 회전 안내 표시');
       // 회전 안내 오버레이가 자동으로 표시됨 (orientation.css)
       return false;
     }
   }
   
   /**
    * 시각적 안내만 제공
    * @returns {boolean} 성공 여부 (false)
    */
   static tryVisualIndicatorOnly() {
     console.log('📱 시각적 회전 안내만 제공 - 사용자 수동 회전 필요');
     
     // 회전 안내 오버레이만 표시하고 사용자 수동 회전 유도
     // 실제 강제 회전은 불가능하므로 false 반환
     return false;
   }
   
   /**
    * 전체 화면 모드 진입 시도
    * @returns {Promise<boolean>} 성공 여부
    */
   static async tryFullscreenMode() {
     try {
       const element = document.documentElement;
       
       // 브라우저별 전체 화면 API 지원 확인
       const requestFullscreen = element.requestFullscreen ||
                               element.mozRequestFullScreen ||
                               element.webkitRequestFullScreen ||
                               element.msRequestFullscreen;
       
       if (!requestFullscreen) {
         console.log('🔄 전체 화면 API 지원 안됨');
         return false;
       }
       
       console.log('🔄 전체 화면 모드 진입 시도');
       
       await requestFullscreen.call(element);
       
       // 전체 화면 진입 후 방향 상태 확인
       setTimeout(() => {
         const currentOrientation = OrientationDetection.getCurrentOrientation();
         if (currentOrientation.isLandscape) {
           console.log('✅ 전체 화면 모드에서 가로모드 감지');
         }
       }, 100);
       
       return true;
       
     } catch (error) {
       console.log('❌ 전체 화면 모드 진입 실패:', error.message);
       return false;
     }
   }
   
   /**
    * 전체 화면 모드 종료
    * @returns {Promise<boolean>} 성공 여부
    */
   static async exitFullscreenMode() {
     try {
       const exitFullscreen = document.exitFullscreen ||
                             document.mozCancelFullScreen ||
                             document.webkitExitFullscreen ||
                             document.msExitFullscreen;
       
       if (!exitFullscreen) {
         console.log('🔄 전체 화면 종료 API 지원 안됨');
         return false;
       }
       
       console.log('🔄 전체 화면 모드 종료 시도');
       
       await exitFullscreen.call(document);
       
       console.log('✅ 전체 화면 모드 종료 성공');
       return true;
       
     } catch (error) {
       console.log('❌ 전체 화면 모드 종료 실패:', error.message);
       return false;
     }
   }
   
   /**
    * 전체 화면 상태 확인
    * @returns {boolean} 전체 화면 여부
    */
   static isFullscreenActive() {
     return !!(document.fullscreenElement ||
               document.mozFullScreenElement ||
               document.webkitFullscreenElement ||
               document.msFullscreenElement);
   }
   
   /**
    * 미디어쿼리 이벤트 리스너 설정
    * @param {Function} callback 방향 변경 시 호출될 콜백
    */
   static setupMediaQueryListener(callback) {
     const mediaQuery = window.matchMedia('(orientation: landscape)');
     
     // 이벤트 리스너 설정
     const handler = (event) => {
       console.log('🔄 미디어쿼리 변경 감지:', {
         matches: event.matches,
         isLandscape: event.matches
       });
       
       if (typeof callback === 'function') {
         callback(event.matches);
       }
     };
     
     // 브라우저 지원에 따라 이벤트 리스너 설정
     if (mediaQuery.addEventListener) {
       mediaQuery.addEventListener('change', handler);
     } else if (mediaQuery.addListener) {
       mediaQuery.addListener(handler);
     }
     
     console.log('🎧 미디어쿼리 이벤트 리스너 설정 완료');
     
     return mediaQuery;
   }
 }
 
 // 전역 접근 가능하도록 설정
 if (typeof window !== 'undefined') {
   window.OrientationFallback = OrientationFallback;
 }
 
