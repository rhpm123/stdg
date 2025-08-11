/**
 * 틀린그림찾기 게임 - 통합 레이아웃 관리 시스템
 * 바텀바와 사이드바 전환 및 통합 관리를 담당합니다.
 * bottom-bar-manager.js의 모든 기능을 통합했습니다.
 */

class LayoutManager {
  constructor() {
    console.log('🚀 통합 LayoutManager 초기화 시작...');
    
    // 사이드바 크기 설정 (모바일 최적화)
    this.sidebarWidth = {
      desktop: 280,
      tablet: 240, 
      mobile: 160,  // 모바일에서 더 작은 크기
      mini: 140     // 소형 모바일에서 최소 크기
    };
    
    // 바텀바 크기 설정 (기존 bottom-bar-manager 기능)
    this.bottomBarHeight = {
      desktop: 80,
      tablet: 70,
      mobile: 65,
      mini: 60
    };
    
    this.currentMode = 'sidebar'; // 기본값을 사이드바로 변경
    this.isInitialized = false;
    this.deviceType = 'desktop';
    this.previousDeviceType = null; // 히스테리시스용 이전 디바이스 타입
    this.isProcessing = false; // 순환 참조 방지 플래그
    
    // Figma 모드 관리 (새롭게 추가)
    this.figmaMode = false;
    this.previousFigmaMode = false;
    this.figmaTransitionInProgress = false;
    
    // Figma 데스크톱 통합 모드 관리
    this.figmaDesktopMode = false;
    this.previousFigmaDesktopMode = false;
    this.figmaDesktopTransitionInProgress = false;
    
    
    // 히스테리시스 마진 설정 (±20px)
    this.hysteresisMargin = 20;
    
    // DOM 요소 참조
    this.bottomBar = null;
    this.rightSidebar = null;
    this.mainContent = null;
    
    // 동기화 매핑 (바텀바 → 사이드바)
    this.syncMapping = {
      'score': 'sidebarScore',
      'timer': 'sidebarTimer', 
      'found': 'sidebarFound',
      'lives': 'sidebarLives',
      'startBtn': 'sidebarStartBtn',
      'hintBtn': 'sidebarHintBtn',
      'healthBarFill': 'sidebarHealthBarFill',
      'healthBarText': 'sidebarHealthBarText'
    };
    
    console.log('🔧 LayoutManager 구성 요소 초기화 완료');
  }

  /**
   * 통합 레이아웃 시스템 초기화
   */
  init() {
    try {
      console.log('🔄 통합 레이아웃 시스템 초기화 중...');
      
      // DOM 요소 확보
      this.acquireDOMElements();
      
      // 디바이스 타입 감지
      this.detectDeviceType();
      
      // CSS 변수 설정
      this.setupCSS();
      
      // 이벤트 리스너 설정
      this.setupEventListeners();
      
      // 초기 레이아웃 모드 결정
      this.determineInitialMode();
      
      // ✅ 사이드바 초기 상태 동기화
      setTimeout(() => {
        this.initializeSidebarState();
      }, 100); // DOM 완전 로딩 후 실행
      
      this.isInitialized = true;
      
      console.log('✅ 통합 LayoutManager 초기화 완료');
      return true;
    } catch (error) {
      console.error('❌ LayoutManager 초기화 실패:', error);
      return false;
    }
  }

  /**
   * DOM 요소 확보
   */
  acquireDOMElements() {
    this.bottomBar = document.querySelector('.bottom-bar');
    this.rightSidebar = document.querySelector('.right-sidebar');
    this.mainContent = document.querySelector('.main-content');
    
    console.log('📍 DOM 요소 확보:', {
      bottomBar: !!this.bottomBar,
      rightSidebar: !!this.rightSidebar,
      mainContent: !!this.mainContent
    });
  }

  /**
   * 디바이스 타입 감지 (히스테리시스 마진 적용)
   */
  detectDeviceType() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const previousType = this.previousDeviceType || this.deviceType;
    
    // 히스테리시스 마진을 적용한 디바이스 타입 감지
    let newDeviceType = this.deviceType;
    
    // 각 경계값에 히스테리시스 마진 적용
    const desktopThreshold = 1024;
    const tabletThreshold = 768;
    const mobileThreshold = 480;
    
    // 현재 디바이스 타입에 따라 임계값 조정
    if (previousType === 'desktop') {
      // desktop에서 다운그레이드 시 더 낮은 임계값 적용
      if (width >= desktopThreshold - this.hysteresisMargin) {
        newDeviceType = 'desktop';
      } else if (width >= tabletThreshold - this.hysteresisMargin) {
        newDeviceType = 'tablet';
      } else if (width >= mobileThreshold - this.hysteresisMargin) {
        newDeviceType = 'mobile';
      } else {
        newDeviceType = 'mini';
      }
    } else if (previousType === 'tablet') {
      // tablet에서 업그레이드/다운그레이드 시 마진 적용
      if (width >= desktopThreshold + this.hysteresisMargin) {
        newDeviceType = 'desktop';
      } else if (width >= tabletThreshold - this.hysteresisMargin) {
        newDeviceType = 'tablet';
      } else if (width >= mobileThreshold - this.hysteresisMargin) {
        newDeviceType = 'mobile';
      } else {
        newDeviceType = 'mini';
      }
    } else if (previousType === 'mobile') {
      // mobile에서 업그레이드/다운그레이드 시 마진 적용
      if (width >= desktopThreshold + this.hysteresisMargin) {
        newDeviceType = 'desktop';
      } else if (width >= tabletThreshold + this.hysteresisMargin) {
        newDeviceType = 'tablet';
      } else if (width >= mobileThreshold - this.hysteresisMargin) {
        newDeviceType = 'mobile';
      } else {
        newDeviceType = 'mini';
      }
    } else {
      // mini에서 업그레이드 시 더 높은 임계값 적용
      if (width >= desktopThreshold + this.hysteresisMargin) {
        newDeviceType = 'desktop';
      } else if (width >= tabletThreshold + this.hysteresisMargin) {
        newDeviceType = 'tablet';
      } else if (width >= mobileThreshold + this.hysteresisMargin) {
        newDeviceType = 'mobile';
      } else {
        newDeviceType = 'mini';
      }
    }
    
    // 디바이스 타입 업데이트
    this.previousDeviceType = this.deviceType;
    this.deviceType = newDeviceType;
    
    // 디바이스 타입 변경이 있을 때만 로그 출력
    if (this.previousDeviceType !== this.deviceType) {
      if (typeof logger !== 'undefined') {
        logger.debug(`📱 디바이스 감지: ${this.deviceType} (${width}×${height}px) - ${width >= 768 ? '사이드바 모드' : '바텀바 모드'}`);
        logger.debug(`🔄 디바이스 타입 변경: ${this.previousDeviceType} → ${this.deviceType} (히스테리시스 마진: ±${this.hysteresisMargin}px)`);
      }
    }
  }

  /**
   * CSS 변수 설정 (통합 시스템)
   */
  setupCSS() {
    const root = document.documentElement;
    
    // 사이드바 관련 CSS 변수
    const sidebarWidth = this.sidebarWidth[this.deviceType];
    root.style.setProperty('--game-right-sidebar-width', `${sidebarWidth}px`);
    
    // 바텀바 관련 CSS 변수 (기존 bottom-bar-manager 기능)
    const bottomBarHeight = this.bottomBarHeight[this.deviceType];
    root.style.setProperty('--dynamic-bottom-bar-height', `${bottomBarHeight}px`);
    root.style.setProperty('--game-bottom-bar-height', `${bottomBarHeight}px`);
    
    // 메인 콘텐츠 높이 계산
    const headerHeight = 60; // 고정 헤더 높이
    const mainContentHeight = `calc(100vh - ${headerHeight}px - ${bottomBarHeight}px)`;
    root.style.setProperty('--main-content-height', mainContentHeight);
    
    // ✅ 반응형 사이드바 너비 시스템 로깅
    if (typeof logger !== 'undefined') {
      logger.debug('📐 반응형 사이드바 너비 설정:', {
        deviceType: this.deviceType,
        sidebarWidth: `${sidebarWidth}px`,
        bottomBarHeight: `${bottomBarHeight}px`,
        viewportSize: `${window.innerWidth}×${window.innerHeight}px`,
        cssVariable: getComputedStyle(root).getPropertyValue('--game-right-sidebar-width').trim()
      });
    }
  }

  /**
   * 이벤트 리스너 설정
   */
  setupEventListeners() {
    // 통합 디바운스 관리자 사용
    if (typeof debounceManager !== 'undefined') {
      // 화면 크기 변경 감지 (통합 디바운스 적용)
      window.addEventListener('resize', () => {
        debounceManager.handleLayoutResize(() => {
          this.handleResize();
        }, this);
      });
      
      // 화면 회전 감지 (통합 디바운스 적용)
      window.addEventListener('orientationchange', () => {
        debounceManager.handleOrientationChange(() => {
          this.handleResize();
        }, this);
      });
    } else {
      // 폴백: 기본 디바운스 처리
      let resizeTimeout;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
          this.handleResize();
        }, 150);
      });
      
      // 화면 회전 감지
      window.addEventListener('orientationchange', () => {
        setTimeout(() => {
          this.handleResize();
        }, 200);
      });
    }
    
    // ✅ 사이드바 버튼 이벤트 핸들러 연결
    this.setupSidebarButtonHandlers();
    
    console.log('👂 이벤트 리스너 설정 완료 (통합 디바운스 관리자 사용)');
  }

  /**
   * 화면 크기 변경 처리
   */
  handleResize() {
    try {
      // 순환 참조 방지: 이미 처리 중인 경우 무시
      if (this.isProcessing) {
        if (typeof logger !== 'undefined') {
          logger.debug('⚠️ Layout 처리 중 - 순환 참조 방지로 무시');
        }
        return;
      }
      
      // 처리 플래그 설정
      this.isProcessing = true;
      
      const startTime = performance.now();
      const beforeDevice = this.deviceType;
      const beforeWidth = this.sidebarWidth[this.deviceType];
      
      this.detectDeviceType();
      this.setupCSS();
      
      // 현재 모드에 따라 레이아웃 재조정
      if (this.currentMode === 'sidebar') {
        this.applySidebarMode();
      } else {
        this.applyBottomBarMode();
      }
      
      // Figma 모드 상태 감지 및 처리
      this.checkFigmaMode();
      
      // Figma 데스크톱 모드 상태 감지 및 처리
      this.checkFigmaDesktopMode();
      
      const endTime = performance.now();
      const afterWidth = this.sidebarWidth[this.deviceType];
      
      // 실제 디바이스 타입 변경이 있을 때만 로그 출력
      if (beforeDevice !== this.deviceType) {
        if (typeof logger !== 'undefined') {
          logger.debug('�� 화면 크기 변경 감지, 레이아웃 재계산 중...');
          logger.debug('🔄 반응형 사이드바 너비 재계산 완료:', {
            deviceChange: `${beforeDevice} → ${this.deviceType}`,
            widthChange: `${beforeWidth}px → ${afterWidth}px`,
            changed: true,
            performanceMs: (endTime - startTime).toFixed(2),
            currentMode: this.currentMode,
            viewportSize: `${window.innerWidth}×${window.innerHeight}px`
          });
        }
      }
      
    } catch (error) {
      console.error('❌ Layout 처리 중 오류:', error);
    } finally {
      // 처리 완료 후 플래그 해제
      this.isProcessing = false;
    }
  }

  /**
   * 초기 레이아웃 모드 결정 (모든 디바이스에서 사이드바 활성화)
   */
  determineInitialMode() {
    // 모든 디바이스에서 사이드바 모드 활성화
    // 모바일에서는 더 작은 사이드바 크기로 조정
    this.switchToSidebar();
    
    console.log(`🎯 초기 레이아웃 모드: ${this.currentMode} (${this.deviceType})`);
  }

  /**
   * 사이드바 모드로 전환 (모든 디바이스 지원)
   */
  switchToSidebar() {
    this.currentMode = 'sidebar';
    this.applySidebarMode();
    console.log('🔄 사이드바 모드로 전환');
  }

  /**
   * 사이드바 모드 적용 (모바일 최적화)
   */
  applySidebarMode() {
    // 바텀바 숨김
    if (this.bottomBar) {
      this.bottomBar.style.display = 'none';
    }
    
    // 사이드바 표시
    if (this.rightSidebar) {
      this.rightSidebar.style.display = 'flex';
      this.rightSidebar.classList.add('active');
    }
    
    // 메인 콘텐츠 영역 조정
    if (this.mainContent) {
      const sidebarWidth = this.sidebarWidth[this.deviceType];
      this.mainContent.style.marginRight = `${sidebarWidth}px`;
      this.mainContent.style.marginBottom = '0';
    }
    
    // 모바일에서 사이드바 강제 활성화
    if (this.deviceType === 'mobile' || this.deviceType === 'mini') {
      document.documentElement.style.setProperty('--game-right-sidebar-width', 
        `${this.sidebarWidth[this.deviceType]}px`);
    }
    
    if (typeof logger !== 'undefined') {
      logger.debug('📐 사이드바 모드 레이아웃 적용 완료', {
        deviceType: this.deviceType,
        sidebarWidth: this.sidebarWidth[this.deviceType]
      });
    }
  }

  /**
   * 바텀바 모드 적용
   */
  applyBottomBarMode() {
    if (this.rightSidebar) {
      this.rightSidebar.style.display = 'none';
    }
    
    if (this.bottomBar) {
      this.bottomBar.style.display = 'block';
    }
    
    // 메인 콘텐츠 영역 조정 (바텀바용)
    if (this.mainContent) {
      this.mainContent.style.marginRight = '0';
      this.mainContent.style.marginBottom = `${this.bottomBarHeight[this.deviceType]}px`;
    }
    
    if (typeof logger !== 'undefined') {
      logger.debug('📐 바텀바 모드 레이아웃 적용 완료');
    }
  }

  /**
   * 요소 동기화 (바텀바 ↔ 사이드바)
   */
  syncToSidebar(elementType, value) {
    try {
      const sidebarElements = {
        score: document.getElementById('sidebarScore'),
        timer: document.getElementById('sidebarTimer'),
        found: document.getElementById('sidebarFound'),
        lives: document.getElementById('sidebarLives')
      };
      
      const element = sidebarElements[elementType];
      if (element) {
        // 안전한 값 처리
        const safeValue = value !== null && value !== undefined ? String(value) : '';
        element.textContent = safeValue;
        console.log(`🔗 사이드바 동기화: ${elementType} = ${safeValue}`);
        return true;
      } else {
        console.warn(`⚠️ 사이드바 요소를 찾을 수 없음: ${elementType}`);
        return false;
      }
    } catch (error) {
      console.error(`❌ 사이드바 동기화 실패 (${elementType}):`, error);
      return false;
    }
  }

  /**
   * 모든 요소 일괄 동기화
   */
  syncAllElements() {
    Object.keys(this.syncMapping).forEach(bottomBarId => {
      const bottomElement = document.getElementById(bottomBarId);
      const sidebarId = this.syncMapping[bottomBarId];
      const sidebarElement = document.getElementById(sidebarId);
      
      if (bottomElement && sidebarElement) {
        if (bottomElement.tagName === 'BUTTON' && sidebarElement.tagName === 'BUTTON') {
          // 버튼의 경우 상태와 텍스트 동기화
          sidebarElement.disabled = bottomElement.disabled;
          sidebarElement.textContent = bottomElement.textContent;
        } else {
          // 일반 요소의 경우 텍스트만 동기화
          sidebarElement.textContent = bottomElement.textContent;
        }
      }
    });
    
    console.log('🔄 모든 요소 일괄 동기화 완료');
  }

  /**
   * 바텀바 강제 숨김 (완전 제거용)
   */
  forceHideBottomBar() {
    if (this.bottomBar) {
      this.bottomBar.style.setProperty('display', 'none', 'important');
      this.bottomBar.style.setProperty('visibility', 'hidden', 'important');
      this.bottomBar.style.setProperty('opacity', '0', 'important');
      this.bottomBar.style.setProperty('height', '0', 'important');
      this.bottomBar.style.setProperty('overflow', 'hidden', 'important');
    }
    
    console.log('🚫 바텀바 강제 숨김 적용');
  }

  /**
   * 사이드바 버튼 이벤트 핸들러 설정
   */
  setupSidebarButtonHandlers() {
    // 사이드바 시작 버튼
    const sidebarStartBtn = document.getElementById('sidebarStartBtn');
    const originalStartBtn = document.getElementById('startBtn');
    
    if (sidebarStartBtn && originalStartBtn) {
      sidebarStartBtn.addEventListener('click', () => {
        originalStartBtn.click(); // 원본 버튼 클릭 이벤트 트리거
        console.log('🎮 사이드바 시작 버튼 클릭됨');
      });
    }
    
    // 사이드바 힌트 버튼
    const sidebarHintBtn = document.getElementById('sidebarHintBtn');
    const originalHintBtn = document.getElementById('hintBtn');
    
    if (sidebarHintBtn && originalHintBtn) {
      sidebarHintBtn.addEventListener('click', () => {
        originalHintBtn.click(); // 원본 버튼 클릭 이벤트 트리거
        console.log('💡 사이드바 힌트 버튼 클릭됨');
      });
    }
    
    console.log('🔗 사이드바 버튼 이벤트 핸들러 설정 완료');
  }

  /**
   * 사이드바 초기 상태 동기화
   */
  initializeSidebarState() {
    try {
      // 게임 상태가 있다면 초기 동기화 수행
      if (typeof gameState !== 'undefined' && gameState) {
        this.syncToSidebar('score', gameState.score || 0);
        this.syncToSidebar('found', `${(gameState.foundPoints || []).length}/${(gameState.answerPoints || []).length}`);
        this.syncToSidebar('timer', '00:00');
      }
      
      // 하트 시스템 초기화
      if (window.heartSystem) {
        const heartText = '❤️'.repeat(window.heartSystem.getCurrentHearts() || 5);
        this.syncToSidebar('lives', heartText);
      }
      
      // 버튼 상태 초기화
      const startBtn = document.getElementById('startBtn');
      const hintBtn = document.getElementById('hintBtn');
      const sidebarStartBtn = document.getElementById('sidebarStartBtn');
      const sidebarHintBtn = document.getElementById('sidebarHintBtn');
      
      if (startBtn && sidebarStartBtn) {
        sidebarStartBtn.disabled = startBtn.disabled;
        sidebarStartBtn.textContent = startBtn.textContent || '게임 시작';
      }
      
      if (hintBtn && sidebarHintBtn) {
        sidebarHintBtn.disabled = hintBtn.disabled || true;
        sidebarHintBtn.textContent = hintBtn.textContent || '💡 힌트';
      }
      
      console.log('🔄 사이드바 초기 상태 동기화 완료');
    } catch (error) {
      console.error('❌ 사이드바 초기화 중 오류:', error);
    }
  }

  /**
   * 현재 모드 확인
   */
  getCurrentMode() {
    return this.currentMode;
  }

  /**
   * 시스템 상태 확인
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      deviceType: this.deviceType,
      currentMode: this.currentMode,
      sidebarWidth: this.sidebarWidth[this.deviceType],
      bottomBarHeight: this.bottomBarHeight[this.deviceType],
      elements: {
        bottomBar: !!this.bottomBar,
        rightSidebar: !!this.rightSidebar,
        mainContent: !!this.mainContent
      }
    };
  }

  /**
   * 반응형 사이드바 너비 시스템 검증 테스트
   */
  testResponsiveWidthSystem() {
    console.group('🧪 반응형 사이드바 너비 시스템 테스트');
    
    try {
      const root = document.documentElement;
      const currentViewport = { width: window.innerWidth, height: window.innerHeight };
      const currentDevice = this.deviceType;
      const expectedWidth = this.sidebarWidth[currentDevice];
      const actualCSSVariable = getComputedStyle(root).getPropertyValue('--game-right-sidebar-width').trim();
      const sidebarElement = document.querySelector('.right-sidebar');
      const actualSidebarWidth = sidebarElement ? getComputedStyle(sidebarElement).width : 'N/A';
      
      // 테스트 결과 수집
      const testResults = {
        viewport: currentViewport,
        detectedDevice: currentDevice,
        expectedWidth: `${expectedWidth}px`,
        cssVariable: actualCSSVariable,
        actualSidebarWidth: actualSidebarWidth,
        cssVariableMatch: actualCSSVariable === `${expectedWidth}px`,
        allDeviceSizes: this.sidebarWidth,
        breakpoints: {
          desktop: `>= 1024px (현재: ${currentViewport.width >= 1024 ? '✅' : '❌'})`,
          tablet: `768-1023px (현재: ${currentViewport.width >= 768 && currentViewport.width < 1024 ? '✅' : '❌'})`,
          mobile: `480-767px (현재: ${currentViewport.width >= 480 && currentViewport.width < 768 ? '✅' : '❌'})`,
          mini: `< 480px (현재: ${currentViewport.width < 480 ? '✅' : '❌'})`
        }
      };
      
      console.log('📊 반응형 시스템 현재 상태:', testResults);
      
      // 통과/실패 판정
      const testPassed = testResults.cssVariableMatch;
      console.log(`🎯 테스트 결과: ${testPassed ? '✅ 통과' : '❌ 실패'}`);
      
      if (!testPassed) {
        console.warn('⚠️ CSS 변수와 예상 너비가 일치하지 않습니다!');
      }
      
      return testResults;
      
    } catch (error) {
      console.error('❌ 반응형 시스템 테스트 중 오류:', error);
      return { error: error.message };
    } finally {
      console.groupEnd();
    }
  }

  /**
   * 시스템 해제
   */
  destroy() {
    try {
      // 이벤트 리스너 제거
      window.removeEventListener('resize', this.handleResize);
      window.removeEventListener('orientationchange', this.handleResize);
      
      this.isInitialized = false;
      console.log('🗑️ LayoutManager 해제 완료');
    } catch (error) {
      console.error('❌ LayoutManager 해제 실패:', error);
    }
  
  /**
   * Figma 모드 상태 감지 및 처리
   */
  checkFigmaMode() {
    try {
      // gameState에서 Figma 모드 상태 확인
      const newFigmaMode = typeof gameState !== 'undefined' && 
                          gameState.orientation && 
                          gameState.orientation.figmaMode === true;
      
      // 상태 변경 감지
      if (newFigmaMode !== this.figmaMode && !this.figmaTransitionInProgress) {
        console.log(`🎨 Figma 모드 변경 감지: ${this.figmaMode} → ${newFigmaMode}`);
        
        this.previousFigmaMode = this.figmaMode;
        this.figmaMode = newFigmaMode;
        
        // Figma 모드 전환 처리
        this.handleFigmaModeTransition();
      }
      
      return this.figmaMode;
    } catch (error) {
      console.error('❌ Figma 모드 감지 실패:', error);
      return false;
    }
  }
  
  /**
   * Figma 모드 전환 처리
   */
  async handleFigmaModeTransition() {
    if (this.figmaTransitionInProgress) {
      console.log('⚠️ Figma 모드 전환 이미 진행 중');
      return;
    }
    
    try {
      this.figmaTransitionInProgress = true;
      
      if (this.figmaMode) {
        // Figma 모드 활성화
        await this.enableFigmaLayoutMode();
      } else {
        // Figma 모드 비활성화
        await this.disableFigmaLayoutMode();
      }
      
      console.log(`🎨 Figma 모드 전환 완료: ${this.figmaMode}`);
    } catch (error) {
      console.error('❌ Figma 모드 전환 실패:', error);
    } finally {
      this.figmaTransitionInProgress = false;
    }
  }
  
  /**
   * Figma 레이아웃 모드 활성화
   */
  async enableFigmaLayoutMode() {
    try {
      console.log('🎨 Figma 레이아웃 모드 활성화 시작...');
      
      // CSS 전환 애니메이션 효과
      document.body.style.transition = 'all 0.3s ease';
      
      // 사이드바 최소 모드로 전환
      this.applySidebarMode();
      
      // Figma 전용 CSS 클래스 확인 (이미 OrientationController에서 추가됨)
      if (!document.body.classList.contains('figma-landscape-mode')) {
        document.body.classList.add('figma-landscape-mode');
      }
      
      // 이미지 및 사이드바 크기 최적화
      this.optimizeFigmaLayout();
      
      // 짧은 딬레이 후 애니메이션 제거
      setTimeout(() => {
        document.body.style.transition = '';
      }, 300);
      
      console.log('✅ Figma 레이아웃 모드 활성화 완료');
    } catch (error) {
      console.error('❌ Figma 레이아웃 모드 활성화 실패:', error);
    }
  }
  
  /**
   * Figma 레이아웃 모드 비활성화
   */
  async disableFigmaLayoutMode() {
    try {
      console.log('🔄 Figma 레이아웃 모드 비활성화 시작...');
      
      // CSS 전환 애니메이션 효과
      document.body.style.transition = 'all 0.3s ease';
      
      // Figma CSS 클래스 제거
      document.body.classList.remove('figma-landscape-mode');
      
      // 기본 레이아웃으로 복원
      this.detectDeviceType();
      this.setupCSS();
      
      // 현재 모드에 따른 레이아웃 적용
      if (this.currentMode === 'sidebar') {
        this.applySidebarMode();
      } else {
        this.applyBottomBarMode();
      }
      
      // 짧은 딬레이 후 애니메이션 제거
      setTimeout(() => {
        document.body.style.transition = '';
      }, 300);
      
      console.log('✅ Figma 레이아웃 모드 비활성화 완료');
    } catch (error) {
      console.error('❌ Figma 레이아웃 모드 비활성화 실패:', error);
    }
  }
  
  /**
   * Figma 데스크톱 모드 자동 감지
   */
  checkFigmaDesktopMode() {
    try {
      // 순환 참조 방지
      if (this.figmaDesktopTransitionInProgress) {
        return;
      }
      
      // gameState에서 Figma 모드 상태 확인
      const currentFigmaDesktopMode = !!(
        (typeof gameState !== 'undefined' && 
         gameState.orientation && 
         gameState.orientation.layoutMode === 'figma-unified') ||
        document.body.classList.contains('figma-unified')
      );
      
      // 상태 변화 감지
      if (this.figmaDesktopMode !== currentFigmaDesktopMode) {
        console.log('🔄 Figma 데스크톱 모드 변화 감지:', {
          이전: this.figmaDesktopMode,
          현재: currentFigmaDesktopMode
        });
        
        this.previousFigmaDesktopMode = this.figmaDesktopMode;
        this.figmaDesktopMode = currentFigmaDesktopMode;
        
        // 전환 처리
        this.handleFigmaDesktopTransition();
      }
    } catch (error) {
      console.error('❌ Figma 데스크톱 모드 감지 실패:', error);
    }
  }
  
  /**
   * Figma 데스크톱 모드 전환 처리
   */
  handleFigmaDesktopTransition() {
    try {
      // 전환 진행 중 플래그 설정
      this.figmaDesktopTransitionInProgress = true;
      
      if (this.figmaDesktopMode) {
        // Figma 데스크톱 모드 활성화
        this.enableFigmaDesktopLayoutMode();
      } else {
        // Figma 데스크톱 모드 비활성화
        this.disableFigmaDesktopLayoutMode();
      }
      
      // 전환 완료 후 플래그 해제
      setTimeout(() => {
        this.figmaDesktopTransitionInProgress = false;
      }, 350); // 애니메이션 시간 + 여유시간
      
    } catch (error) {
      console.error('❌ Figma 데스크톱 모드 전환 처리 실패:', error);
      this.figmaDesktopTransitionInProgress = false;
    }
  }
  
  /**
   * Figma 데스크톱 레이아웃 모드 활성화
   */
  enableFigmaDesktopLayoutMode() {
    try {
      console.log('🖥️ Figma 데스크톱 레이아웃 모드 활성화 중...');
      
      // 부드러운 전환을 위한 애니메이션 설정
      document.body.style.transition = 'all 0.3s ease-in-out';
      
      // Figma 데스크톱 레이아웃 최적화 적용
      this.optimizeFigmaDesktopLayout();
      
      // 기존 레이아웃 모드 비활성화
      this.currentMode = 'figma-desktop';
      
      // 애니메이션 완료 후 transition 제거
      setTimeout(() => {
        document.body.style.transition = '';
      }, 300);
      
      console.log('✅ Figma 데스크톱 레이아웃 모드 활성화 완료');
    } catch (error) {
      console.error('❌ Figma 데스크톱 레이아웃 모드 활성화 실패:', error);
    }
  }
  
  /**
   * Figma 데스크톱 레이아웃 모드 비활성화
   */
  disableFigmaDesktopLayoutMode() {
    try {
      console.log('🔄 Figma 데스크톱 레이아웃 모드 비활성화 중...');
      
      // 부드러운 전환을 위한 애니메이션 설정
      document.body.style.transition = 'all 0.3s ease-in-out';
      
      // CSS 변수 원래대로 복원
      const root = document.documentElement;
      root.style.removeProperty('--game-width');
      root.style.removeProperty('--game-height');
      root.style.removeProperty('--figma-header-height');
      root.style.removeProperty('--figma-sidebar-width');
      
      // 기본 레이아웃 모드로 복원
      this.determineInitialMode();
      
      // 현재 모드에 따른 레이아웃 적용
      if (this.currentMode === 'sidebar') {
        this.applySidebarMode();
      } else {
        this.applyBottomBarMode();
      }
      
      // 애니메이션 완료 후 transition 제거
      setTimeout(() => {
        document.body.style.transition = '';
      }, 300);
      
      console.log('✅ Figma 데스크톱 레이아웃 모드 비활성화 완료');
    } catch (error) {
      console.error('❌ Figma 데스크톱 레이아웃 모드 비활성화 실패:', error);
    }
  }
  
  /**
   * Figma 데스크톱 레이아웃 최적화
   */
  optimizeFigmaDesktopLayout() {
    try {
      const root = document.documentElement;
      
      // Figma 디자인 사양에 맞는 CSS 변수 설정
      root.style.setProperty('--game-width', '842px');
      root.style.setProperty('--game-height', '386px');
      root.style.setProperty('--figma-header-height', '25px');
      root.style.setProperty('--figma-sidebar-width', '35px');
      
      // 이미지 컨테이너 정확한 위치 설정
      const imagesContainer = document.querySelector('.images-container');
      if (imagesContainer) {
        // Figma 사양: 787×335px (메인 게임 영역에서 사이드바 제외)
        imagesContainer.style.width = '787px';
        imagesContainer.style.height = '335px';
        imagesContainer.style.display = 'flex';
        imagesContainer.style.gap = '5px';
      }
      
      // 이미지 섹션 정확한 크기 설정
      const imageSections = document.querySelectorAll('.image-section');
      imageSections.forEach(section => {
        section.style.width = '391px';
        section.style.height = '335px';
        section.style.maxWidth = '391px';
        section.style.maxHeight = '335px';
      });
      
      // 실제 이미지 크기 설정
      const gameImages = document.querySelectorAll('.game-image');
      gameImages.forEach(image => {
        image.style.width = '375px';
        image.style.height = '335px';
        image.style.maxWidth = '375px';
        image.style.maxHeight = '335px';
      });
      
      // 사이드바 고정 크기 설정
      const sidebar = document.querySelector('.right-sidebar');
      if (sidebar) {
        sidebar.style.width = '35px';
        sidebar.style.minWidth = '35px';
        sidebar.style.maxWidth = '35px';
        sidebar.style.height = '335px';
      }
      
      // 메인 레이아웃 래퍼 설정
      const mainLayoutWrapper = document.querySelector('.main-layout-wrapper');
      if (mainLayoutWrapper) {
        mainLayoutWrapper.style.width = '822px';
        mainLayoutWrapper.style.height = '335px';
        mainLayoutWrapper.style.display = 'grid';
        mainLayoutWrapper.style.gridTemplateColumns = '1fr 35px';
        mainLayoutWrapper.style.gap = '0';
      }
      
      console.log('🖥️ Figma 데스크톱 레이아웃 최적화 완료');
    } catch (error) {
      console.error('❌ Figma 데스크톱 레이아웃 최적화 실패:', error);
    }
  }
  
  /**
   * Figma 레이아웃 최적화 (기존 모바일 Figma 모드용)
   */
  optimizeFigmaLayout() {
    try {
      const root = document.documentElement;
      
      // Figma 디자인에 맞는 사이드바 너비 (38px)
      root.style.setProperty('--game-right-sidebar-width', '38px');
      
      // 이미지 컨테이너 최대화
      const imagesContainer = document.querySelector('.images-container');
      if (imagesContainer) {
        imagesContainer.style.width = 'calc(100vw - 38px)';
        imagesContainer.style.height = '100%';
      }
      
      // 사이드바 컴팩트 모드 스타일 적용
      const sidebar = document.querySelector('.right-sidebar');
      if (sidebar) {
        sidebar.style.width = '38px';
        sidebar.style.minWidth = '38px';
        sidebar.style.maxWidth = '38px';
      }
      
      console.log('🎨 Figma 레이아웃 최적화 완료');
    } catch (error) {
      console.error('❌ Figma 레이아웃 최적화 실패:', error);
    }
  
}

// 전역 LayoutManager 인스턴스 생성
if (typeof window !== 'undefined') {
  window.layoutManager = new LayoutManager();
  
  // 하위 호환성: bottomBarManager 별칭 유지
  window.bottomBarManager = window.layoutManager;
  
  // ✅ 개발자용 전역 테스트 함수들
  window.testResponsiveWidth = () => {
    if (window.layoutManager) {
      return window.layoutManager.testResponsiveWidthSystem();
    } else {
      console.error('❌ LayoutManager가 초기화되지 않았습니다.');
    }
  };
  
  window.checkLayoutStatus = () => {
    if (window.layoutManager) {
      console.log('📋 현재 레이아웃 상태:', window.layoutManager.getStatus());
    } else {
      console.error('❌ LayoutManager가 초기화되지 않았습니다.');
    }
  };
  
  window.triggerLayoutResize = () => {
    if (window.layoutManager && window.layoutManager.isInitialized) {
      window.layoutManager.handleResize();
      console.log('🔄 레이아웃 강제 재계산 완료');
    } else {
      console.error('❌ LayoutManager가 초기화되지 않았습니다.');
    }
  };
  
  console.log('🌐 전역 반응형 테스트 함수 등록 완료:');
  console.log('   - window.testResponsiveWidth() : 반응형 시스템 테스트');
  console.log('   - window.checkLayoutStatus() : 현재 상태 확인');  
  console.log('   - window.triggerLayoutResize() : 강제 재계산');
}

// 페이지 로드 시 자동 초기화
document.addEventListener('DOMContentLoaded', () => {
  window.layoutManager.init();
});

// 모듈 시스템 지원
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LayoutManager;
}

console.log('✅ 통합 LayoutManager 모듈 로드 완료 - bottom-bar-manager 기능 통합됨'); 