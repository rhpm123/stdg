 /**
  * 틀린그림찾기 게임 - Orientation Core 모듈
  * 화면 방향 제어의 핵심 로직을 담당합니다.
  * 
  * @author Shrimp Task Manager
  * @version 1.0.0
  */
 
 import { OrientationDetection } from './orientation-detection.js';
 import { OrientationFallback } from './orientation-fallback.js';
 
 export class OrientationCore {
   constructor() {
     this.isSupported = false;
     this.isLandscape = false;
     this.callbacks = [];
     this.initialized = false;
     this.fallbackMethods = [];
     this.supportInfo = null;
     this.isProcessing = false; // 순환 참조 방지 플래그
     
     // 지원 성에 따른 초기화
     this.initialize();
   }
   
   /**
    * 코어 초기화
    */
   initialize() {
     // 브라우저 지원 여부 확인
     this.isSupported = OrientationDetection.checkOrientationSupport();
     this.supportInfo = OrientationDetection.getBrowserSupportInfo();
     
     // 폴백 메커니즘 우선순위 설정
     this.fallbackMethods = OrientationFallback.setupFallbackPriority(this.supportInfo);
     
     // 초기 방향 상태 업데이트
     this.updateOrientationState();
     
     // 이벤트 리스너 설정
     this.setupEventListeners();
     
     this.initialized = true;
     console.log('🔄 OrientationCore 초기화 완료');
   }
   
   /**
    * 이벤트 리스너 설정
    */
   setupEventListeners() {
     // Orientation change 이벤트
     window.addEventListener('orientationchange', () => {
       this.handleOrientationChange('orientationchange');
     });
     
     // Resize 이벤트
     window.addEventListener('resize', () => {
       // 지연시켜서 전환 완료 후 업데이트
       setTimeout(() => {
         this.handleOrientationChange('resize');
       }, 100);
     });
     
     // 미디어쿼리 이벤트 리스너 설정
     OrientationFallback.setupMediaQueryListener((isLandscape) => {
       this.isLandscape = isLandscape;
       this.handleOrientationChange('media-query');
     });
     
     // 전체화면 이벤트 리스너 설정
     this.setupFullscreenListeners();
   }
   
   /**
    * 전체화면 이벤트 리스너 설정
    */
   setupFullscreenListeners() {
     // 전체화면 변경 이벤트 리스너들
     const fullscreenEvents = [
       'fullscreenchange',
       'webkitfullscreenchange',
       'mozfullscreenchange',
       'MSFullscreenChange'
     ];
     
     fullscreenEvents.forEach(event => {
       document.addEventListener(event, () => {
         this.handleFullscreenChange();
       });
     });
     
     console.log('🎧 전체화면 이벤트 리스너 설정 완료');
   }
   
   /**
    * 전체화면 변경 처리
    */
   handleFullscreenChange() {
     const isCurrentlyFullscreen = OrientationFallback.isFullscreenActive();
     
     console.log('🎥 전체화면 변경 감지:', {
       isFullscreen: isCurrentlyFullscreen,
       timestamp: Date.now()
     });
     
     // 게임 상태 동기화
     if (typeof gameState !== 'undefined' && gameState.orientation) {
       gameState.orientation.isFullscreen = isCurrentlyFullscreen;
     }
     
     // 콜백 실행
     this.triggerCallbacks('fullscreenChange', {
       isFullscreen: isCurrentlyFullscreen,
       timestamp: Date.now()
     });
     
     // 전체화면 해제 시 가로모드 유지 체크
     if (!isCurrentlyFullscreen && this.isLandscape) {
       console.log('🔄 전체화면 해제됨, 가로모드 상태 유지 확인');
       setTimeout(() => {
         this.handleOrientationChange('fullscreen-exit');
       }, 100);
     }
   }
   
   /**
    * 방향 상태 업데이트
    */
   updateOrientationState() {
     const currentOrientation = OrientationDetection.getCurrentOrientation();
     this.isLandscape = currentOrientation.isLandscape;
     
     console.log('🔄 방향 상태 업데이트:', {
       angle: currentOrientation.angle,
       isLandscape: this.isLandscape,
       timestamp: Date.now()
     });
   }
   
   /**
    * 방향 변경 이벤트 처리
    * @param {string} source 이벤트 발생원
    */
   handleOrientationChange(source = 'unknown') {
     try {
       // 순환 참조 방지: 이미 처리 중인 경우 무시
       if (this.isProcessing) {
         if (typeof logger !== 'undefined') {
           logger.debug('⚠️ Orientation 처리 중 - 순환 참조 방지로 무시:', source);
         }
         return;
       }
       
       // 처리 플래그 설정
       this.isProcessing = true;
       
       const previousState = this.isLandscape;
       this.updateOrientationState();
       
       // 상태가 실제로 변경된 경우에만 처리
       if (previousState !== this.isLandscape) {
         if (typeof logger !== 'undefined') {
           logger.debug('🔄 Orientation 변경 감지:', {
             source: source,
             from: previousState ? 'landscape' : 'portrait',
             to: this.isLandscape ? 'landscape' : 'portrait'
           });
         }
         
         // 게임 상태 업데이트
         if (typeof gameState !== 'undefined' && gameState.orientation) {
           gameState.orientation.isLandscape = this.isLandscape;
           
           // Bottom-bar 모드 업데이트 (v2.0)
           this.updateBottomBarMode();
         }
         
         // Layout Manager 사이드바 너비 재계산 트리거
         if (window.layoutManager && typeof window.layoutManager.handleResize === 'function') {
           setTimeout(() => {
             window.layoutManager.handleResize();
             if (typeof logger !== 'undefined') {
               logger.debug('🔗 Orientation 변경 시 사이드바 너비 재계산 완료');
             }
           }, 100); // 화면 회전 완료 후 실행
         }
         
         // 콜백 실행
         this.triggerCallbacks('orientationChange', {
           isLandscape: this.isLandscape,
           previousState: previousState,
           source: source
         });
       }
       
     } catch (error) {
       console.error('❌ Orientation 변경 처리 중 오류:', error);
     } finally {
       // 처리 완료 후 플래그 해제
       this.isProcessing = false;
     }
   }
   
   /**
    * Bottom-bar 모드 업데이트
    */
   updateBottomBarMode() {
     if (typeof gameState !== 'undefined' && gameState.ui && gameState.ui.bottomBar) {
       gameState.ui.bottomBar.isLandscape = this.isLandscape;
       
       // 가로모드: 아래쪽 버튼 좌우 전체
       // 세로모드: 아래쪽 버튼 중앙 적절히
       gameState.ui.bottomBar.mode = this.isLandscape ? 'landscape' : 'portrait';
       
       console.log('🔄 Bottom-bar 모드 업데이트:', {
         mode: gameState.ui.bottomBar.mode,
         isLandscape: this.isLandscape
       });
     }
   }
   
   /**
    * 가로모드 강제 시도
    * @returns {Promise<boolean>} 성공 여부
    */
   async forceLandscapeMode() {
     if (this.isLandscape) {
       console.log('✅ 이미 가로모드임');
       return true;
     }
     
     console.log('🔄 가로모드 강제 시도 시작 (방법 순서):', this.fallbackMethods);
     
     // 폴백 메소드 순서대로 시도
     for (const method of this.fallbackMethods) {
       let result = false;
       
       try {
         switch (method) {
           case 'screen-orientation-api':
             result = await OrientationFallback.tryScreenOrientationAPI();
             break;
             
           case 'orientationchange-event':
             result = await OrientationFallback.tryOrientationChangeEvent();
             break;
             
           case 'css-media-query':
             result = OrientationFallback.tryCSSMediaQueryDetection();
             break;
             
           case 'visual-indicator':
             result = OrientationFallback.tryVisualIndicatorOnly();
             break;
         }
         
         if (result) {
           console.log('✅ 가로모드 강제 성공:', method);
           this.updateOrientationState();
           return true;
         }
         
       } catch (error) {
         console.error('❌ 가로모드 강제 오류:', method, error);
       }
     }
     
     console.log('⚠️ 모든 가로모드 강제 시도 실패');
     return false;
   }
   
   /**
    * 콜백 등록
    * @param {string} eventType 이벤트 타입
    * @param {Function} callback 콜백 함수
    */
   addEventListener(eventType, callback) {
     if (typeof callback !== 'function') {
       console.error('❌ 콜백은 함수여야 합니다');
       return;
     }
     
     if (!this.callbacks[eventType]) {
       this.callbacks[eventType] = [];
     }
     
     this.callbacks[eventType].push(callback);
     console.log('🎧 콜백 등록:', eventType);
   }
   
   /**
    * 콜백 제거
    * @param {string} eventType 이벤트 타입
    * @param {Function} callback 콜백 함수
    */
   removeEventListener(eventType, callback) {
     if (!this.callbacks[eventType]) return;
     
     const index = this.callbacks[eventType].indexOf(callback);
     if (index > -1) {
       this.callbacks[eventType].splice(index, 1);
       console.log('🎧 콜백 제거:', eventType);
     }
   }
   
   /**
    * 콜백 실행
    * @param {string} eventType 이벤트 타입
    * @param {Object} eventData 이벤트 데이터
    */
   triggerCallbacks(eventType, eventData) {
     if (!this.callbacks[eventType]) return;
     
     this.callbacks[eventType].forEach(callback => {
       try {
         callback(eventData);
       } catch (error) {
         console.error('❌ 콜백 실행 오류:', error);
       }
     });
     
     console.log('🔔 콜백 실행:', eventType, eventData);
   }
   
   /**
    * 게임 시작 시 전체화면 모드 자동 진입
    * @returns {Promise<boolean>} 성공 여부
    */
   async enterFullscreenForGame() {
     // 모바일 기기이고 가로모드일 때만 전체화면 시도
     if (OrientationDetection.isMobileDevice() && this.isLandscape) {
       console.log('🎮 게임 시작: 모바일 가로모드에서 전체화면 모드 진입 시도');
       return await OrientationFallback.tryFullscreenMode();
     } else {
       console.log('ℹ️ 전체화면 조건 미충족:', {
         isMobile: OrientationDetection.isMobileDevice(),
         isLandscape: this.isLandscape
       });
       return false;
     }
   }
   
   /**
    * 전체화면 모드 종료
    * @returns {Promise<boolean>} 성공 여부
    */
   async exitFullscreen() {
     return await OrientationFallback.exitFullscreenMode();
   }
   
   /**
    * 현재 상태 정보 반환
    * @returns {Object} 상태 정보
    */
   getState() {
     return {
       isSupported: this.isSupported,
       isLandscape: this.isLandscape,
       isFullscreen: OrientationFallback.isFullscreenActive(),
       supportInfo: this.supportInfo,
       fallbackMethods: this.fallbackMethods,
       initialized: this.initialized
     };
   }
 }
 
 // 전역 접근 가능하도록 설정
 if (typeof window !== 'undefined') {
   window.OrientationCore = OrientationCore;
 }
 
