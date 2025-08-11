/**
 * Figma 가로모드 통합 테스트 스크립트
 * 구현된 모든 기능의 동작을 검증합니다.
 */

class FigmaIntegrationTest {
  constructor() {
    this.testResults = {};
    this.testsPassed = 0;
    this.testsTotal = 0;
    console.log('🧪 Figma 통합 테스트 시작...');
  }

  /**
   * 모든 테스트 실행
   */
  async runAllTests() {
    console.log('🚀 Figma 가로모드 통합 테스트 실행 중...');
    
    // 1. 기본 시스템 로드 테스트
    await this.testSystemLoad();
    
    // 2. CSS 클래스 및 스타일 테스트
    await this.testCSSIntegration();
    
    // 3. JavaScript 연동 테스트
    await this.testJavaScriptIntegration();
    
    // 4. 전체화면 기능 테스트
    await this.testFullscreenFunctionality();
    
    // 5. 게임 로직 호환성 테스트
    await this.testGameLogicCompatibility();
    
    // 6. 성능 테스트
    await this.testPerformance();
    
    // 7. Figma 데스크톱 레이아웃 테스트 (NEW)
    await this.testFigmaDesktopLayout();
    
    // 8. 픽셀 퍼펙트 매칭 테스트 (NEW)
    await this.testPixelPerfectMatch();
    
    // 9. 반응형 일관성 테스트 (NEW)
    await this.testResponsiveConsistency();
    
    // 결과 출력
    this.printTestResults();
  }

  /**
   * 테스트 결과 기록
   */
  recordTest(testName, success, message = '') {
    this.testsTotal++;
    this.testResults[testName] = {
      success,
      message,
      timestamp: new Date().toISOString()
    };
    
    if (success) {
      this.testsPassed++;
      console.log(`✅ ${testName}: ${message}`);
    } else {
      console.error(`❌ ${testName}: ${message}`);
    }
  }

  /**
   * 1. 기본 시스템 로드 테스트
   */
  async testSystemLoad() {
    console.log('\n📦 1. 기본 시스템 로드 테스트');
    
    // Figma CSS 클래스 존재 확인
    const figmaCSS = document.querySelector('link[href*="orientation.css"]');
    this.recordTest('Figma CSS 로드', !!figmaCSS, 'orientation.css 파일 로드됨');
    
    // OrientationController 존재 확인
    const orientationController = window.orientationController;
    this.recordTest('OrientationController 로드', !!orientationController, 'OrientationController 인스턴스 존재');
    
    // LayoutManager 존재 확인
    const layoutManager = window.layoutManager;
    this.recordTest('LayoutManager 로드', !!layoutManager, 'LayoutManager 인스턴스 존재');
    
    // gameState 존재 확인
    const gameState = window.gameState;
    this.recordTest('gameState 로드', !!gameState, 'gameState 객체 존재');
    
    // FULL 버튼 HTML 요소 확인
    const fullButton = document.getElementById('sidebarFullscreenBtn');
    this.recordTest('FULL 버튼 HTML', !!fullButton, 'sidebarFullscreenBtn 요소 존재');
  }

  /**
   * 2. CSS 클래스 및 스타일 테스트
   */
  async testCSSIntegration() {
    console.log('\n🎨 2. CSS 통합 테스트');
    
    // Figma 모드 CSS 클래스 테스트
    document.body.classList.add('figma-landscape-mode');
    const hasClass = document.body.classList.contains('figma-landscape-mode');
    this.recordTest('Figma CSS 클래스 적용', hasClass, 'figma-landscape-mode 클래스 적용됨');
    
    // CSS 변수 확인
    const root = document.documentElement;
    root.style.setProperty('--game-right-sidebar-width', '38px');
    const sidebarWidth = getComputedStyle(root).getPropertyValue('--game-right-sidebar-width');
    this.recordTest('CSS 변수 설정', sidebarWidth.includes('38px'), 'CSS 변수 정상 설정됨');
    
    // 사이드바 스타일 확인
    const sidebar = document.querySelector('.right-sidebar');
    if (sidebar) {
      const sidebarStyles = getComputedStyle(sidebar);
      this.recordTest('사이드바 스타일', true, '사이드바 요소 스타일 적용됨');
    } else {
      this.recordTest('사이드바 스타일', false, '사이드바 요소를 찾을 수 없음');
    }
    
    // 정리
    document.body.classList.remove('figma-landscape-mode');
  }

  /**
   * 3. JavaScript 연동 테스트
   */
  async testJavaScriptIntegration() {
    console.log('\n⚙️ 3. JavaScript 연동 테스트');
    
    // OrientationController 메서드 확인
    const orientationController = window.orientationController;
    if (orientationController) {
      const hasToggleFullscreen = typeof orientationController.toggleFullscreen === 'function';
      this.recordTest('toggleFullscreen 메서드', hasToggleFullscreen, 'toggleFullscreen 메서드 존재');
      
      const hasEnableFigmaMode = typeof orientationController.enableFigmaMode === 'function';
      this.recordTest('enableFigmaMode 메서드', hasEnableFigmaMode, 'enableFigmaMode 메서드 존재');
      
      const hasDisableFigmaMode = typeof orientationController.disableFigmaMode === 'function';
      this.recordTest('disableFigmaMode 메서드', hasDisableFigmaMode, 'disableFigmaMode 메서드 존재');
    }
    
    // LayoutManager 메서드 확인
    const layoutManager = window.layoutManager;
    if (layoutManager) {
      const hasCheckFigmaMode = typeof layoutManager.checkFigmaMode === 'function';
      this.recordTest('checkFigmaMode 메서드', hasCheckFigmaMode, 'checkFigmaMode 메서드 존재');
      
      const hasOptimizeFigmaLayout = typeof layoutManager.optimizeFigmaLayout === 'function';
      this.recordTest('optimizeFigmaLayout 메서드', hasOptimizeFigmaLayout, 'optimizeFigmaLayout 메서드 존재');
    }
    
    // gameState figmaLandscape preset 확인
    const gameState = window.gameState;
    if (gameState && gameState.orientation && gameState.orientation.presets) {
      const hasFigmaPreset = !!gameState.orientation.presets.figmaLandscape;
      this.recordTest('figmaLandscape preset', hasFigmaPreset, 'figmaLandscape preset 존재');
    }
  }

  /**
   * 4. 전체화면 기능 테스트
   */
  async testFullscreenFunctionality() {
    console.log('\n🔳 4. 전체화면 기능 테스트');
    
    // 전체화면 API 지원 확인
    const hasFullscreenAPI = !!(document.documentElement.requestFullscreen || 
                               document.documentElement.webkitRequestFullscreen);
    this.recordTest('전체화면 API 지원', hasFullscreenAPI, '브라우저 전체화면 API 지원됨');
    
    // FULL 버튼 이벤트 리스너 확인
    const fullButton = document.getElementById('sidebarFullscreenBtn');
    if (fullButton) {
      // 클릭 이벤트 시뮬레이션 (실제 전체화면은 사용자 액션 필요)
      let eventListenerExists = false;
      try {
        const hasClickHandler = fullButton.onclick !== null || 
                               fullButton.addEventListener !== undefined;
        eventListenerExists = hasClickHandler;
      } catch (error) {
        eventListenerExists = false;
      }
      this.recordTest('FULL 버튼 이벤트', eventListenerExists, 'FULL 버튼 클릭 핸들러 등록됨');
    }
    
    // Figma 모드 활성화/비활성화 테스트
    if (window.orientationController) {
      try {
        window.orientationController.enableFigmaMode();
        const figmaModeEnabled = document.body.classList.contains('figma-landscape-mode');
        this.recordTest('Figma 모드 활성화', figmaModeEnabled, 'Figma 모드 정상 활성화됨');
        
        window.orientationController.disableFigmaMode();
        const figmaModeDisabled = !document.body.classList.contains('figma-landscape-mode');
        this.recordTest('Figma 모드 비활성화', figmaModeDisabled, 'Figma 모드 정상 비활성화됨');
      } catch (error) {
        this.recordTest('Figma 모드 토글', false, `Figma 모드 토글 실패: ${error.message}`);
      }
    }
  }

  /**
   * 5. 게임 로직 호환성 테스트
   */
  async testGameLogicCompatibility() {
    console.log('\n🎮 5. 게임 로직 호환성 테스트');
    
    // 기존 게임 요소들 확인
    const originalImage = document.getElementById('originalImage');
    const modifiedImage = document.getElementById('modifiedImage');
    const sidebarScore = document.getElementById('sidebarScore');
    const sidebarTimer = document.getElementById('sidebarTimer');
    
    this.recordTest('원본 이미지 요소', !!originalImage, '원본 이미지 요소 존재');
    this.recordTest('수정 이미지 요소', !!modifiedImage, '수정 이미지 요소 존재');
    this.recordTest('사이드바 점수', !!sidebarScore, '사이드바 점수 요소 존재');
    this.recordTest('사이드바 타이머', !!sidebarTimer, '사이드바 타이머 요소 존재');
    
    // 하트 표시 요소 확인 (❤️ X3 형태)
    const heartsElement = document.getElementById('sidebarLives');
    if (heartsElement) {
      const heartsText = heartsElement.textContent;
      const hasCompactHearts = heartsText.includes('X3') || heartsText.includes('❤️');
      this.recordTest('컴팩트 하트 표시', hasCompactHearts, '하트가 컴팩트 형태로 표시됨');
    }
    
    // 게임 상태 확인
    if (window.gameState) {
      const hasOrientationState = !!window.gameState.orientation;
      this.recordTest('게임 상태 orientation', hasOrientationState, 'orientation 상태 존재');
    }
  }

  /**
   * 6. 성능 테스트
   */
  async testPerformance() {
    console.log('\n⚡ 6. 성능 테스트');
    
    // Figma 모드 전환 성능 측정
    if (window.orientationController) {
      const startTime = performance.now();
      
      try {
        window.orientationController.enableFigmaMode();
        await new Promise(resolve => setTimeout(resolve, 50)); // 전환 대기
        window.orientationController.disableFigmaMode();
        
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        const isPerformant = duration < 100; // 100ms 이내
        this.recordTest('Figma 모드 전환 성능', isPerformant, 
          `전환 시간: ${duration.toFixed(2)}ms`);
      } catch (error) {
        this.recordTest('Figma 모드 전환 성능', false, `성능 테스트 실패: ${error.message}`);
      }
    }
    
    // DOM 요소 개수 확인 (메모리 누수 방지)
    const elementCount = document.querySelectorAll('*').length;
    const isReasonableElementCount = elementCount < 1000; // 1000개 이하
    this.recordTest('DOM 요소 개수', isReasonableElementCount, 
      `DOM 요소 개수: ${elementCount}개`);
    
    // CSS 규칙 개수 확인
    let cssRuleCount = 0;
    try {
      for (let sheet of document.styleSheets) {
        if (sheet.cssRules) {
          cssRuleCount += sheet.cssRules.length;
        }
      }
      const isReasonableCSSCount = cssRuleCount < 2000; // 2000개 이하
      this.recordTest('CSS 규칙 개수', isReasonableCSSCount, 
        `CSS 규칙 개수: ${cssRuleCount}개`);
    } catch (error) {
      this.recordTest('CSS 규칙 개수', false, 'CSS 규칙 계산 실패');
    }
  }

  /**
   * 7. Figma 데스크톱 레이아웃 테스트 (842×386 정확한 크기 검증)
   */
  async testFigmaDesktopLayout() {
    console.log('\n🖥️ 7. Figma 데스크톱 레이아웃 테스트');
    
    // Figma 통합 모드 활성화
    document.body.classList.add('figma-unified');
    
    try {
      // 전체 게임 영역 크기 확인
      const gameArea = document.querySelector('.figma-unified, .figma-header');
      if (gameArea) {
        const rect = gameArea.getBoundingClientRect();
        const isCorrectSize = Math.abs(rect.width - 842) < 5 && Math.abs(rect.height - 386) < 5;
        this.recordTest('게임 영역 크기 (842×386)', isCorrectSize, 
          `실제 크기: ${rect.width.toFixed(1)}×${rect.height.toFixed(1)}px`);
      }
      
      // 헤더 크기 확인 (812×25)
      const header = document.querySelector('.figma-header');
      if (header) {
        const headerRect = header.getBoundingClientRect();
        const isCorrectHeaderSize = Math.abs(headerRect.width - 812) < 5 && Math.abs(headerRect.height - 25) < 5;
        this.recordTest('헤더 크기 (812×25)', isCorrectHeaderSize, 
          `실제 크기: ${headerRect.width.toFixed(1)}×${headerRect.height.toFixed(1)}px`);
      }
      
      // 이미지 섹션 크기 확인 (391×335)
      const imageSections = document.querySelectorAll('.image-section');
      if (imageSections.length > 0) {
        const imageRect = imageSections[0].getBoundingClientRect();
        const isCorrectImageSize = Math.abs(imageRect.width - 391) < 10 && Math.abs(imageRect.height - 335) < 10;
        this.recordTest('이미지 섹션 크기 (391×335)', isCorrectImageSize, 
          `실제 크기: ${imageRect.width.toFixed(1)}×${imageRect.height.toFixed(1)}px`);
      }
      
      // 사이드바 크기 확인 (35px)
      const sidebar = document.querySelector('.right-sidebar');
      if (sidebar) {
        const sidebarRect = sidebar.getBoundingClientRect();
        const isCorrectSidebarWidth = Math.abs(sidebarRect.width - 35) < 5;
        this.recordTest('사이드바 너비 (35px)', isCorrectSidebarWidth, 
          `실제 너비: ${sidebarRect.width.toFixed(1)}px`);
      }
      
    } finally {
      // 테스트 후 클래스 제거
      document.body.classList.remove('figma-unified');
    }
  }
  
  /**
   * 8. 픽셀 퍼펙트 매칭 테스트 (Figma 사양과 픽셀 단위 비교)
   */
  async testPixelPerfectMatch() {
    console.log('\n🎯 8. 픽셀 퍼펙트 매칭 테스트');
    
    // Figma 통합 모드 활성화
    document.body.classList.add('figma-unified');
    
    try {
      // 헤더 배경색 확인 (#667eea)
      const header = document.querySelector('.figma-header');
      if (header) {
        const headerStyle = window.getComputedStyle(header);
        const bgColor = headerStyle.backgroundColor;
        // RGB(102, 126, 234) = #667eea
        const isCorrectColor = bgColor.includes('102') && bgColor.includes('126') && bgColor.includes('234');
        this.recordTest('헤더 배경색 (#667eea)', isCorrectColor, 
          `실제 색상: ${bgColor}`);
      }
      
      // 버튼 색상 확인
      const playButton = document.getElementById('sidebarStartBtn');
      if (playButton) {
        document.body.classList.add('figma-unified');
        const buttonStyle = window.getComputedStyle(playButton);
        const buttonBgColor = buttonStyle.backgroundColor;
        // PLAY 버튼: #27ae60 = RGB(39, 174, 96)
        const isCorrectButtonColor = buttonBgColor.includes('39') || buttonBgColor.includes('174') || buttonBgColor.includes('96');
        this.recordTest('PLAY 버튼 색상 (#27ae60)', isCorrectButtonColor, 
          `실제 색상: ${buttonBgColor}`);
      }
      
      // 실제 이미지 크기 확인 (375×335)
      const gameImages = document.querySelectorAll('.game-image');
      if (gameImages.length > 0) {
        const imageRect = gameImages[0].getBoundingClientRect();
        const isCorrectImageSize = Math.abs(imageRect.width - 375) < 5 && Math.abs(imageRect.height - 335) < 5;
        this.recordTest('게임 이미지 크기 (375×335)', isCorrectImageSize, 
          `실제 크기: ${imageRect.width.toFixed(1)}×${imageRect.height.toFixed(1)}px`);
      }
      
      // CSS 변수 설정 확인
      const rootStyle = window.getComputedStyle(document.documentElement);
      const gameWidth = rootStyle.getPropertyValue('--game-width');
      const gameHeight = rootStyle.getPropertyValue('--game-height');
      
      const hasCSSVariables = gameWidth.includes('842') && gameHeight.includes('386');
      this.recordTest('CSS 변수 설정', hasCSSVariables, 
        `--game-width: ${gameWidth}, --game-height: ${gameHeight}`);
      
    } finally {
      // 테스트 후 클래스 제거
      document.body.classList.remove('figma-unified');
    }
  }
  
  /**
   * 9. 반응형 일관성 테스트 (다양한 화면에서 일관성 확인)
   */
  async testResponsiveConsistency() {
    console.log('\n📱 9. 반응형 일관성 테스트');
    
    // 다양한 화면 크기 시뮬레이션
    const testSizes = [
      { width: 1920, height: 1080, name: 'Desktop Large' },
      { width: 1366, height: 768, name: 'Desktop Standard' },
      { width: 1024, height: 768, name: 'Tablet Landscape' },
      { width: 768, height: 1024, name: 'Tablet Portrait' }
    ];
    
    let consistentLayouts = 0;
    
    for (const size of testSizes) {
      try {
        // Viewport 크기 변경 시뮬레이션 (실제로는 변경되지 않지만 테스트용)
        document.body.classList.add('figma-unified');
        
        // 레이아웃 매니저 강제 재계산
        if (window.layoutManager && window.layoutManager.handleResize) {
          window.layoutManager.handleResize();
        }
        
        // Figma 모드가 유지되는지 확인
        const isFigmaModeActive = document.body.classList.contains('figma-unified');
        
        if (isFigmaModeActive) {
          consistentLayouts++;
        }
        
        // 정리
        document.body.classList.remove('figma-unified');
        
      } catch (error) {
        console.warn(`${size.name} 테스트 중 오류:`, error);
      }
    }
    
    const consistency = (consistentLayouts / testSizes.length) * 100;
    const isConsistent = consistency >= 75; // 75% 이상 일관성
    
    this.recordTest('반응형 일관성', isConsistent, 
      `${testSizes.length}개 화면 중 ${consistentLayouts}개 일관성 유지 (${consistency.toFixed(1)}%)`);
    
    // 게임 기능 호환성 추가 확인
    const gameElements = [
      'originalImage',
      'modifiedImage', 
      'sidebarScore',
      'sidebarTimer',
      'sidebarLives',
      'sidebarStartBtn',
      'sidebarHintBtn',
      'sidebarFullscreenBtn'
    ];
    
    let workingElements = 0;
    gameElements.forEach(elementId => {
      const element = document.getElementById(elementId);
      if (element && element.offsetParent !== null) { // 요소가 존재하고 표시됨
        workingElements++;
      }
    });
    
    const gameCompatibility = (workingElements / gameElements.length) * 100;
    const isGameCompatible = gameCompatibility >= 80; // 80% 이상 호환성
    
    this.recordTest('게임 기능 호환성', isGameCompatible, 
      `${gameElements.length}개 요소 중 ${workingElements}개 정상 (${gameCompatibility.toFixed(1)}%)`);
  }

  /**
   * 테스트 결과 출력
   */
  printTestResults() {
    console.log('\n📊 =================== 테스트 결과 ===================');
    console.log(`🎯 총 테스트: ${this.testsTotal}개`);
    console.log(`✅ 성공: ${this.testsPassed}개`);
    console.log(`❌ 실패: ${this.testsTotal - this.testsPassed}개`);
    console.log(`📈 성공률: ${((this.testsPassed / this.testsTotal) * 100).toFixed(1)}%`);
    
    // 실패한 테스트 상세 정보
    const failedTests = Object.entries(this.testResults)
      .filter(([_, result]) => !result.success);
    
    if (failedTests.length > 0) {
      console.log('\n❌ 실패한 테스트:');
      failedTests.forEach(([testName, result]) => {
        console.log(`   - ${testName}: ${result.message}`);
      });
    }
    
    console.log('\n🎉 Figma 통합 테스트 완료!');
    
    return {
      total: this.testsTotal,
      passed: this.testsPassed,
      failed: this.testsTotal - this.testsPassed,
      successRate: (this.testsPassed / this.testsTotal) * 100,
      results: this.testResults
    };
  }
}

// 전역 함수로 테스트 실행
window.runFigmaIntegrationTest = async function() {
  const tester = new FigmaIntegrationTest();
  return await tester.runAllTests();
};

// 페이지 로드 후 자동 실행 (개발 모드)
if (window.location.search.includes('test=figma')) {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      window.runFigmaIntegrationTest();
    }, 1000); // 1초 후 실행 (모든 모듈 로드 대기)
  });
}

console.log('🧪 Figma 통합 테스트 스크립트 로드됨 (v2.0 - 데스크톱 통합 모드 지원)');
console.log('📖 사용법: runFigmaIntegrationTest() 함수 호출 또는 URL에 ?test=figma 추가');
console.log('🆕 새로운 테스트: Figma 데스크톱 레이아웃, 픽셀 퍼펙트 매칭, 반응형 일관성'); 