/**
 * 틀린그림찾기 게임 - Orientation Controller 통합 모듈
 * 모바일 기기에서 가로모드를 강제하는 기능을 담당합니다.
 * 
 * @author Shrimp Task Manager
 * @version 3.0.0 - ES6 import 제거 및 모듈 통합 버전
 */

/**
 * Orientation Detection 클래스
 * 브라우저별 Screen Orientation API 지원 여부를 감지합니다.
 */
class OrientationDetection {
  // 로그 출력 최적화를 위한 플래그
  static _loggedSupportStatus = false;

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
      
      // 로그 출력 최적화 - 한 번만 출력
      if (!OrientationDetection._loggedSupportStatus) {
        console.log('🔄 Orientation API 지원 상태:', {
          screenOrientation: !!screen.orientation,
          lockFunction: !!(screen.orientation && screen.orientation.lock),
          isSupported: isSupported,
          browser: supportInfo.browser,
          supportLevel: supportInfo.supportLevel,
          fallbackMethod: supportInfo.fallbackMethod
        });
        OrientationDetection._loggedSupportStatus = true;
      }
      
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
        const isSupported = !!(screen && screen.orientation && screen.orientation.lock);
    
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

/**
 * Orientation Fallback 클래스
 * Screen Orientation API가 지원되지 않을 때 사용하는 폴백 메커니즘입니다.
 */
class OrientationFallback {
  /**
   * 폴백 메커니즘 우선순위 설정
   * @param {Object} supportInfo 브라우저 지원 정보
   * @returns {Array} 폴백 메서드 우선순위 배열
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

/**
 * Orientation Core 클래스
 * 화면 방향 제어의 핵심 로직을 담당합니다.
 */
class OrientationCore {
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
        this.isSupported = !!(screen && screen.orientation && screen.orientation.lock);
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

/**
 * Orientation Controller 클래스
 * 모바일 기기에서 가로모드를 강제하는 기능을 담당합니다.
 */
class OrientationController {
  constructor() {
    // 코어 모듈 초기화
    this.core = new OrientationCore();
    
    // 상태 속성 공유
    this.isSupported = this.core.isSupported;
    this.isLandscape = this.core.isLandscape;
    this.callbacks = this.core.callbacks;
    this.initialized = this.core.initialized;
    
    // 상태 동기화
    this.syncState();
    
    console.log('🔄 OrientationController v3.0 초기화 완료');
  }
  
  /**
   * 상태 동기화
   */
  syncState() {
    const state = this.core.getState();
    this.isSupported = state.isSupported;
    this.isLandscape = state.isLandscape;
    this.initialized = state.initialized;
  }
  
  /**
   * 현재 가로모드 여부 확인
   * @returns {boolean} 가로모드 여부
   */
  isCurrentlyLandscape() {
    this.syncState();
    return this.isLandscape;
  }
  
  /**
   * 브라우저 지원 여부 확인
   * @returns {boolean} 지원 여부
   */
  checkOrientationSupport() {
    return OrientationDetection.checkOrientationSupport();
  }
  
  /**
   * 브라우저 지원 정보 수집
   * @returns {Object} 지원 정보
   */
  getBrowserSupportInfo() {
    return OrientationDetection.getBrowserSupportInfo();
  }
  
  /**
   * 모바일 기기 여부 확인
   * @returns {boolean} 모바일 기기 여부
   */
  isMobileDevice() {
    return OrientationDetection.isMobileDevice();
  }
  
  /**
   * 현재 방향 상태 업데이트
   */
  updateOrientationState() {
    this.core.updateOrientationState();
    this.syncState();
  }
  
  /**
   * 가로모드 강제 시도
   * @returns {Promise<boolean>} 성공 여부
   */
  async forceLandscapeMode() {
    const result = await this.core.forceLandscapeMode();
    this.syncState();
    return result;
  }
  
  /**
   * 전체화면 모드 진입
   * @returns {Promise<boolean>} 성공 여부
   */
  async enterFullscreen() {
    return await OrientationFallback.tryFullscreenMode();
  }
  
  /**
   * 전체화면 모드 종료
   * @returns {Promise<boolean>} 성공 여부
   */
  async exitFullscreen() {
    return await this.core.exitFullscreen();
  }
  
  /**
   * 게임 시작 시 전체화면 모드 자동 진입
   * @returns {Promise<boolean>} 성공 여부
   */
  async enterFullscreenForGame() {
    return await this.core.enterFullscreenForGame();
  }
  
  /**
   * 콜백 등록
   * @param {string} eventType 이벤트 타입
   * @param {Function} callback 콜백 함수
   */
  addEventListener(eventType, callback) {
    this.core.addEventListener(eventType, callback);
  }
  
  /**
   * 콜백 제거
   * @param {string} eventType 이벤트 타입
   * @param {Function} callback 콜백 함수
   */
  removeEventListener(eventType, callback) {
    this.core.removeEventListener(eventType, callback);
  }
  
  /**
   * 콜백 실행
   * @param {string} eventType 이벤트 타입
   * @param {Object} eventData 이벤트 데이터
   */
  triggerCallbacks(eventType, eventData) {
    this.core.triggerCallbacks(eventType, eventData);
  }
  
  /**
   * 방향 변경 이벤트 처리
   * @param {string} source 이벤트 발생원
   */
  handleOrientationChange(source) {
    this.core.handleOrientationChange(source);
    this.syncState();
  }
  
  /**
   * 현재 상태 정보 반환
   * @returns {Object} 상태 정보
   */
  getState() {
    return this.core.getState();
  }
  
  /**
   * 현재 상태 정보 반환 (alias)
   * @returns {Object} 상태 정보
   */
  getCurrentState() {
    return this.getState();
  }
  
  /**
   * 초기화 함수
   * @deprecated 생성자에서 자동 호출됨
   */
  initOrientation() {
    console.log('⚠️ initOrientation()는 더 이상 필요하지 않습니다. 생성자에서 자동 초기화됩니다.');
  }
  
  /**
   * 콜백 추가 (alias)
   * @param {string} eventType 이벤트 타입
   * @param {Function} callback 콜백 함수
   */
  addCallback(eventType, callback) {
    this.addEventListener(eventType, callback);
  }
  
  // 하위 호환성을 위한 추가 메서드들
  handleFullscreenChange() {
    this.core.handleFullscreenChange();
    this.syncState();
  }
  
  setupFullscreenListeners() {
    console.log('⚠️ setupFullscreenListeners 이미 OrientationCore에서 처리됨');
  }
  
  setupFallbackPriority(supportInfo) {
    return OrientationFallback.setupFallbackPriority(supportInfo);
  }
  
  async tryScreenOrientationAPI() {
    return await OrientationFallback.tryScreenOrientationAPI();
  }
  
  async tryOrientationChangeEvent() {
    return await OrientationFallback.tryOrientationChangeEvent();
  }
  
  tryCSSMediaQueryDetection() {
    return OrientationFallback.tryCSSMediaQueryDetection();
  }
  
  tryVisualIndicatorOnly() {
    return OrientationFallback.tryVisualIndicatorOnly();
  }
  
  
  /**
   * 전체화면 모드로 전환
   * @returns {Promise<boolean>} 성공 여부
   */
  async enterFullscreen() {
    try {
      if (!document.fullscreenElement) {
        // Figma 모드 활성화
        this.enableFigmaMode();
        
        // 전체화면 요청
        await document.documentElement.requestFullscreen();
        
        console.log('🎆 전체화면 모드 활성화');
        return true;
      } else {
        console.log('⚠️ 이미 전체화면 모드입니다');
        return false;
      }
    } catch (error) {
      console.error('❌ 전체화면 전환 실패:', error);
      return false;
    }
  }
  
  /**
   * 전체화면 모드 종료
   * @returns {Promise<boolean>} 성공 여부
   */
  async exitFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        
        // Figma 모드 비활성화
        this.disableFigmaMode();
        
        console.log('🔙 전체화면 모드 종료');
        return true;
      } else {
        console.log('⚠️ 이미 전체화면 모드가 아닙니다');
        return false;
      }
    } catch (error) {
      console.error('❌ 전체화면 종료 실패:', error);
      return false;
    }
  }
  
  /**
   * 전체화면 모드 토글
   * @returns {Promise<boolean>} 성공 여부
   */
  async toggleFullscreen() {
    if (document.fullscreenElement) {
      return await this.exitFullscreen();
    } else {
      return await this.enterFullscreen();
    }
  }
  
  /**
   * Figma 디자인 모드 활성화
   */
  enableFigmaMode() {
    try {
      // body에 figma-landscape-mode 클래스 추가
      document.body.classList.add('figma-landscape-mode');
      
      // gameState 업데이트
      if (typeof gameState !== 'undefined' && gameState.orientation) {
        gameState.orientation.figmaMode = true;
      }
      
      console.log('🎨 Figma 디자인 모드 활성화');
    } catch (error) {
      console.error('❌ Figma 모드 활성화 실패:', error);
    }
  }
  
  /**
   * Figma 데스크톱 통합 모드 활성화
   */
  enableFigmaDesktopMode() {
    try {
      // body에 figma-unified 클래스 추가
      document.body.classList.add('figma-unified');
      
      // gameState 업데이트
      if (typeof gameState !== 'undefined' && gameState.orientation) {
        gameState.orientation.figmaMode = true;
        gameState.orientation.layoutMode = 'figma-unified';
        
        // figmaDesktop 프리셋 적용
        if (gameState.orientation.presets && gameState.orientation.presets.figmaDesktop) {
          const preset = gameState.orientation.presets.figmaDesktop;
          Object.assign(gameState.orientation, preset);
        }
      }
      
      console.log('🖥️ Figma 데스크톱 통합 모드 활성화');
      return true;
    } catch (error) {
      console.error('❌ Figma 데스크톱 모드 활성화 실패:', error);
      return false;
    }
  }
  
  /**
   * Figma 모드 자동 감지 및 활성화
   */
  detectAndActivateFigmaMode() {
    try {
      // URL 파라미터 확인
      const urlParams = new URLSearchParams(window.location.search);
      const hasFigmaParam = urlParams.has('figma') || urlParams.get('test') === 'figma';
      
      // 화면 크기 기반 감지 (선택적)
      const isDesktopSize = window.innerWidth >= 842 && window.innerHeight >= 386;
      
      if (hasFigmaParam || isDesktopSize) {
        return this.enableFigmaDesktopMode();
      }
      
      return false;
    } catch (error) {
      console.error('❌ Figma 모드 자동 감지 실패:', error);
      return false;
    }
  }
  
  /**
   * 전체화면과 Figma 모드 연동 토글
   * @returns {Promise<boolean>} 성공 여부
   */
  async toggleFullscreenWithFigma() {
    try {
      if (document.fullscreenElement) {
        // 전체화면 종료 시 Figma 모드 유지
        await document.exitFullscreen();
        console.log('🔙 전체화면 종료 (Figma 모드 유지)');
        return true;
      } else {
        // 전체화면 진입 시 Figma 모드 활성화
        this.enableFigmaDesktopMode();
        await document.documentElement.requestFullscreen();
        console.log('🎆 전체화면 + Figma 통합 모드 활성화');
        return true;
      }
    } catch (error) {
      console.error('❌ 전체화면 + Figma 모드 토글 실패:', error);
      return false;
    }
  }
  
  /**
   * 레이아웃 전환 애니메이션 적용
   * @param {number} duration 애니메이션 지속 시간 (밀리초)
   */
  applyLayoutTransition(duration = 300) {
    try {
      const elements = [
        document.querySelector('.main-layout-wrapper'),
        document.querySelector('.game-header-top'),
        document.querySelector('.images-container'),
        document.querySelector('.right-sidebar')
      ];
      
      elements.forEach(element => {
        if (element) {
          element.style.transition = `all ${duration}ms ease-in-out`;
          
          // 애니메이션 완료 후 transition 제거
          setTimeout(() => {
            element.style.transition = '';
          }, duration + 50);
        }
      });
      
      console.log(`🎭 레이아웃 전환 애니메이션 적용 (${duration}ms)`);
    } catch (error) {
      console.error('❌ 레이아웃 전환 애니메이션 적용 실패:', error);
    }
  }
  
  /**
   * Figma 디자인 모드 비활성화
   */
  disableFigmaMode() {
    try {
      // 모든 Figma 관련 클래스 제거
      document.body.classList.remove('figma-landscape-mode');
      document.body.classList.remove('figma-unified');
      
      // gameState 업데이트
      if (typeof gameState !== 'undefined' && gameState.orientation) {
        gameState.orientation.figmaMode = false;
        gameState.orientation.layoutMode = 'auto';
      }
      
      console.log('🔄 Figma 디자인 모드 비활성화');
    } catch (error) {
      console.error('❌ Figma 모드 비활성화 실패:', error);
    }
  }
  
  updateBottomBarMode() {
    this.core.updateBottomBarMode();
  }
}

// 전역 객체에 모든 클래스 등록
if (typeof window !== 'undefined') {
  window.OrientationDetection = OrientationDetection;
  window.OrientationFallback = OrientationFallback;
  window.OrientationCore = OrientationCore;
  window.OrientationController = OrientationController;
  
  // 자동 초기화 (DOMContentLoaded 시)
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.orientationController) {
      window.orientationController = new OrientationController();
      console.log('🌐 전역 OrientationController 인스턴스 생성 완료');
    }
  });
}

// 모듈 로더 시스템에 안전하게 등록
if (typeof window !== 'undefined' && 
    window.gameModuleLoader && 
    typeof window.gameModuleLoader.registerModule === 'function') {
  try {
    window.gameModuleLoader.registerModule('orientationController', OrientationController, []);
    console.log('🔧 OrientationController가 모듈 로더에 등록되었습니다.');
  } catch (error) {
    console.warn('⚠️ OrientationController 모듈 등록 실패:', error.message);
  }
} else {
  console.warn('⚠️ gameModuleLoader가 아직 준비되지 않았습니다. OrientationController는 전역으로만 등록됩니다.');
}

// 즉시 사용 가능하도록 전역 등록
if (typeof window !== 'undefined') {
  console.log('✅ OrientationController 통합 모듈 로드 완료 - ES6 import 제거됨');
  
  // FULL 버튼 이벤트 핸들러 설정 (Figma 통합 모드 지원)
  document.addEventListener('DOMContentLoaded', () => {
    const fullscreenBtn = document.getElementById('sidebarFullscreenBtn');
    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', async () => {
        try {
          if (window.orientationController) {
            // 레이아웃 전환 애니메이션 적용
            window.orientationController.applyLayoutTransition(300);
            
            // Figma 모드와 연동된 전체화면 토글
            const success = await window.orientationController.toggleFullscreenWithFigma();
            
            if (success) {
              console.log('🎆 FULL 버튼: Figma 통합 모드 + 전체화면 전환 성공');
            } else {
              console.log('⚠️ FULL 버튼: 전환 실패, 기본 토글 시도');
              // 대안: 기본 전체화면 토글
              await window.orientationController.toggleFullscreen();
            }
          } else {
            console.error('❌ OrientationController가 초기화되지 않았습니다');
          }
        } catch (error) {
          console.error('❌ FULL 버튼 클릭 처리 중 오류:', error);
        }
      });
      
      console.log('🔘 FULL 버튼 이벤트 핸들러 등록 완료 (Figma 통합 모드 지원)');
    } else {
      console.warn('⚠️ FULL 버튼(sidebarFullscreenBtn)을 찾을 수 없습니다');
    }
    
    // 자동 Figma 모드 감지 및 활성화
    if (window.orientationController && 
        typeof window.orientationController.detectAndActivateFigmaMode === 'function') {
      setTimeout(() => {
        const activated = window.orientationController.detectAndActivateFigmaMode();
        if (activated) {
          console.log('🎯 자동 Figma 모드 감지 및 활성화 완료');
        }
      }, 100);
    }
  });
}
  