/* ============================================
   Figma 디자인 통합 JavaScript
   기존 게임 로직과 새로운 Figma UI 연동
   ============================================ */

/**
 * Figma UI 요소들과 기존 게임 시스템 연동
 */
class FigmaGameIntegration {
  constructor() {
    this.isInitialized = false;
    this.syncInterval = null;
    
    // 요소 매핑 테이블
    this.elementMap = {
      // 버튼 매핑
      buttons: {
        'figmaStartBtn': 'startBtn',
        'figmaHintBtn': 'hintBtn', 
        'figmaFullBtn': 'sidebarFullscreenBtn'
      },
      
      // 컸테이너 매핑
      containers: {
        'figmaOriginalContainer': 'originalContainer',
        'figmaModifiedContainer': 'modifiedContainer'
      },
      
      // 통계 표시 매핑
      stats: {
        'figmaHeaderScore': 'score',
        'figmaHeaderTimer': 'timer',
        'figmaHeaderHearts': 'lives',
        'figmaProgressText': 'found',
        'figmaHeartsText': 'sidebarLives'
      },
      
      // 하트 요소 매핑 (새로운 구조)
      heartElements: {
        'heart-icon': 'heartDisplay',
        'heart-count': 'heartCounter'
      }
      };
    
    this.init();
  }
  
  /**
   * 초기화
   */
  init() {
    if (this.isInitialized) return;
    
    try {
      this.setupButtonSynchronization();
      this.setupImageContainerSynchronization();
      this.setupStatsSynchronization();
      this.setupHeartElementsSynchronization();
      this.setupEventDelegation();
      
      // 주기적 동기화 시작 (1초마다)
      this.startSyncLoop();
      
      this.isInitialized = true;
      console.log('✅ Figma 게임 통합 초기화 완료');
      
    } catch (error) {
      console.error('❌ Figma 게임 통합 초기화 실패:', error);
    }
  }
  
  /**
   * 버튼 동기화 설정
   */
  setupButtonSynchronization() {
    Object.entries(this.elementMap.buttons).forEach(([figmaId, originalId]) => {
      const figmaBtn = document.getElementById(figmaId);
      const originalBtn = document.getElementById(originalId);
      
      if (figmaBtn && originalBtn) {
        // 게임 시작 버튼에 대한 특별한 처리
        if (figmaId === 'figmaStartBtn') {
          this.setupStartButtonHandler(figmaBtn, originalBtn);
        } else {
          // 기본 버튼 클릭 이벤트 전달
          figmaBtn.addEventListener('click', (e) => {
            e.preventDefault();
            console.log(`🎯 Figma 버튼 클릭: ${figmaId} → ${originalId}`);
            originalBtn.click();
          });
        }
        
        // 초기 상태 동기화
        this.syncButtonState(figmaBtn, originalBtn);
        
        console.log(`🔗 버튼 연동 완료: ${figmaId} ↔ ${originalId}`);
      }
    });
  }
  
  /**
   * 게임 시작 버튼 전용 핸들러 설정
   */
  setupStartButtonHandler(figmaStartBtn, originalStartBtn) {
    figmaStartBtn.addEventListener('click', (e) => {
      e.preventDefault();
      console.log('🎯 Figma 게임 시작 버튼 클릭!');
      
      // 게임 시작 전 필수 조건 확인
      if (!this.canStartGame()) {
        console.log('❌ 게임 시작 조건 미충족');
        return;
      }
      
      // 버튼 상태를 진행 중으로 변경
      this.updateStartButtonState('starting');
      
      // 게임 시작 함수 호출
      try {
        if (typeof startGame === 'function') {
          console.log('🚀 게임 시작 함수 호출');
          startGame();
          
          // 게임 시작 성공 시 버튼 상태 변경
          setTimeout(() => {
            this.updateStartButtonState('playing');
          }, 500);
        } else {
          throw new Error('startGame 함수를 찾을 수 없습니다.');
        }
      } catch (error) {
        console.error('❌ 게임 시작 실패:', error);
        // 에러 시 버튼 상태 복원
        this.updateStartButtonState('ready');
        
        // 사용자에게 에러 메시지 표시
        if (typeof showMessage === 'function') {
          showMessage('게임 시작에 실패했습니다. 페이지를 새로고침해 주세요.', 'error');
        }
      }
    });
    
    console.log('✅ 게임 시작 버튼 전용 핸들러 설정 완료');
  }
  
  /**
   * 게임 시작 가능 여부 확인
   */
  canStartGame() {
    // 이미지가 로드되었는지 확인
    const figmaOriginalContainer = document.getElementById('figmaOriginalContainer');
    const figmaModifiedContainer = document.getElementById('figmaModifiedContainer');
    
    if (figmaOriginalContainer && figmaModifiedContainer) {
      const originalImg = figmaOriginalContainer.querySelector('img');
      const modifiedImg = figmaModifiedContainer.querySelector('img');
      
      if (!originalImg || !modifiedImg || !originalImg.src || !modifiedImg.src) {
        if (typeof showMessage === 'function') {
          showMessage('이미지 로딩을 기다리는 중입니다...', 'warning');
        }
        return false;
      }
    }
    
    // 게임 상태 확인
    if (typeof gameState !== 'undefined') {
      if (gameState.isGameActive) {
        if (typeof showMessage === 'function') {
          showMessage('게임이 이미 진행 중입니다.', 'warning');
        }
        return false;
      }
      
      // 정답 데이터 확인
      if (!gameState.answerPoints || gameState.answerPoints.length === 0) {
        if (typeof showMessage === 'function') {
          showMessage('게임 데이터를 먼저 로딩해주세요.', 'error');
        }
        return false;
      }
    }
    
    return true;
  }
  
  /**
   * 게임 시작 버튼 상태 업데이트
   */
  updateStartButtonState(state) {
    const figmaStartBtn = document.getElementById('figmaStartBtn');
    if (!figmaStartBtn) return;
    
    switch (state) {
      case 'ready':
        figmaStartBtn.textContent = 'PLAY';
        figmaStartBtn.disabled = false;
        figmaStartBtn.classList.remove('starting', 'playing');
        figmaStartBtn.classList.add('ready');
        break;
        
      case 'starting':
        figmaStartBtn.textContent = '시작 중...';
        figmaStartBtn.disabled = true;
        figmaStartBtn.classList.remove('ready', 'playing');
        figmaStartBtn.classList.add('starting');
        break;
        
      case 'playing':
        figmaStartBtn.textContent = '게임 진행 중';
        figmaStartBtn.disabled = true;
        figmaStartBtn.classList.remove('ready', 'starting');
        figmaStartBtn.classList.add('playing');
        break;
        
      case 'completed':
        figmaStartBtn.textContent = '완료';
        figmaStartBtn.disabled = true;
        figmaStartBtn.classList.remove('ready', 'starting', 'playing');
        figmaStartBtn.classList.add('completed');
        break;
        
      default:
        console.warn('⚠️ 알 수 없는 버튼 상태:', state);
    }
    
    console.log(`🔄 게임 시작 버튼 상태 변경: ${state}`);
  }
  
  /**
   * 이미지 컨테이너 동기화 설정
   */
  setupImageContainerSynchronization() {
    Object.entries(this.elementMap.containers).forEach(([figmaId, originalId]) => {
      const figmaContainer = document.getElementById(figmaId);
      const originalContainer = document.getElementById(originalId);
      
      if (figmaContainer && originalContainer) {
        // 이미지 요소 복사
        const originalImg = originalContainer.querySelector('img');
        const figmaImg = figmaContainer.querySelector('img');
        
        if (originalImg && figmaImg) {
          // 이미지 소스 동기화
          figmaImg.src = originalImg.src;
          figmaImg.alt = originalImg.alt;
          
          // 클릭 이벤트 위임 (수정된 이미지만)
          if (figmaId === 'figmaModifiedContainer') {
            figmaContainer.addEventListener('click', (e) => {
              console.log('🖱️ Figma 수정 이미지 클릭');
              this.forwardClickEvent(e, figmaContainer, originalContainer);
            });
          }
          
          console.log(`🖼️ 이미지 컨테이너 연동 완료: ${figmaId} ↔ ${originalId}`);
        }
      }
    });
  }
  
  /**
   * 통계 동기화 설정
   */
  setupStatsSynchronization() {
    // 통계 요소들은 주기적 동기화로 처리
    console.log('📊 통계 동기화 설정 완료 (주기적 업데이트)');
  }
  
  /**
   * 하트 요소 동기화 설정
   */
  setupHeartElementsSynchronization() {
    // 하트 아이콘과 카운트 요소들에 대한 동기화 설정
    Object.entries(this.elementMap.heartElements).forEach(([figmaClass, originalId]) => {
      const heartElements = document.querySelectorAll(`.${figmaClass}`);
      
      heartElements.forEach((element) => {
        // 주기적 동기화로 처리될 예정
        console.log(`❤️ 하트 요소 매핑 설정: ${figmaClass} ↔ ${originalId}`);
      });
    });
    
    console.log('❤️ 하트 요소 동기화 설정 완료');
  }
  
  /**
   * 이벤트 위임 설정
   */
  setupEventDelegation() {
    // 전역 게임 상태 변경 이벤트 리스너
    document.addEventListener('gameStateChanged', (e) => {
      this.handleGameStateChange(e.detail);
    });
    
    // 이미지 로드 이벤트 리스너
    document.addEventListener('imagesLoaded', () => {
      this.syncImageSources();
    });
  }
  
  /**
   * 주기적 동기화 루프 시작
   */
  startSyncLoop() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }
    
    this.syncInterval = setInterval(() => {
      this.syncAllElements();
    }, 1000); // 1초마다 동기화
  }
  
  /**
   * 모든 요소 동기화
   */
  syncAllElements() {
    try {
      this.syncButtons();
      this.syncStats();
      this.syncImages();
    } catch (error) {
      console.warn('⚠️ 동기화 중 오류:', error);
    }
  }
  
  /**
   * 버튼 상태 동기화
   */
  syncButtons() {
    Object.entries(this.elementMap.buttons).forEach(([figmaId, originalId]) => {
      const figmaBtn = document.getElementById(figmaId);
      const originalBtn = document.getElementById(originalId);
      
      if (figmaBtn && originalBtn) {
        this.syncButtonState(figmaBtn, originalBtn);
      }
    });
  }
  
  /**
   * 개별 버튼 상태 동기화
   */
  syncButtonState(figmaBtn, originalBtn) {
    // 게임 시작 버튼은 별도 로직으로 처리
    if (figmaBtn.id === 'figmaStartBtn') {
      this.updateStartButtonBasedOnGameState();
      return;
    }
    
    // 활성화/비활성화 상태 동기화
    figmaBtn.disabled = originalBtn.disabled;
    
    // 텍스트 동기화 (특별한 경우 제외)
    if (!figmaBtn.dataset.keepText) {
      const originalText = originalBtn.textContent || originalBtn.innerHTML;
      if (originalText && !originalText.includes('💡') && !originalText.includes('FULL')) {
        // HINT, FULL 텍스트는 유지
        if (figmaBtn.classList.contains('hint')) {
          figmaBtn.textContent = 'HINT';
        } else if (figmaBtn.classList.contains('full')) {
          figmaBtn.textContent = 'FULL';
        }
      }
    }
    
    // 스타일 동기화
    if (originalBtn.disabled) {
      figmaBtn.style.opacity = '0.5';
    } else {
      figmaBtn.style.opacity = '1';
    }
  }
  
  /**
   * 통계 정보 동기화
   */
  syncStats() {
    Object.entries(this.elementMap.stats).forEach(([figmaId, originalId]) => {
      const figmaEl = document.getElementById(figmaId);
      const originalEl = document.getElementById(originalId);
      
      if (figmaEl && originalEl) {
        const originalText = originalEl.textContent || originalEl.innerHTML;
        
        // 특별한 형식 처리
        if (figmaId === 'figmaHeaderScore') {
          figmaEl.textContent = `🏆 ${originalText}`;
        } else if (figmaId === 'figmaHeaderTimer') {
          // 타이머는 updateTimerDisplay()에서 직접 처리하므로 게임 상태 확인만
          this.syncTimerState(figmaEl);
        } else if (figmaId === 'figmaHeaderHearts') {
          // 헤더 하트는 HeartSystem에서 직접 처리하므로 상태 확인만
          this.syncHeartState(figmaEl, 'header');
        } else if (figmaId === 'figmaProgressText') {
          figmaEl.textContent = originalText;
        } else if (figmaId === 'figmaHeartsText') {
          // 사이드바 하트는 HeartSystem에서 직접 처리하므로 상태 확인만
          this.syncHeartState(figmaEl, 'sidebar');
        } else {
          figmaEl.textContent = originalText;
        }
      }
    });
  }
  
  /**
   * 타이머 상태 동기화
   */
  syncTimerState(figmaTimerEl) {
    if (!figmaTimerEl || typeof gameState === 'undefined') return;
    
    // 게임이 시작되지 않았으면 00:00으로 초기화
    if (!gameState.isGameActive && gameState.elapsedTime === 0) {
      figmaTimerEl.textContent = '⏰ 00:00';
      figmaTimerEl.style.color = '';
      figmaTimerEl.style.fontWeight = '';
      figmaTimerEl.classList.remove('timer-warning');
      return;
    }
    
    // 게임이 일시정지되었으면 시각적 표시
    if (gameState.isPaused) {
      figmaTimerEl.classList.add('timer-paused');
    } else {
      figmaTimerEl.classList.remove('timer-paused');
    }
    
    // updateTimerDisplay()가 호출되지 않을 경우를 위한 백업 업데이트
    if (gameState.isGameActive && figmaTimerEl.textContent === '⏰ 00:00') {
      const minutes = Math.floor(gameState.elapsedTime / 60000);
      const seconds = Math.floor((gameState.elapsedTime % 60000) / 1000);
      const timeText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      figmaTimerEl.textContent = `⏰ ${timeText}`;
    }
  }
  
  /**
   * 하트 상태 동기화
   */
  syncHeartState(figmaHeartEl, location) {
    if (!figmaHeartEl || typeof window.heartSystem === 'undefined') return;
    
    const heartSystem = window.heartSystem;
    
    // HeartSystem이 초기화되지 않았으면 초기화
    if (!heartSystem.initialized) {
      heartSystem.init();
    }
    
    // 게임이 시작되지 않았으면 초기 상태로 설정
    if (typeof gameState !== 'undefined' && !gameState.isGameActive && gameState.elapsedTime === 0) {
      if (location === 'header') {
        figmaHeartEl.textContent = `❤️ X${heartSystem.maxHearts}`;
      } else if (location === 'sidebar') {
        const heartIcon = figmaHeartEl.querySelector('.heart-icon');
        const heartCount = figmaHeartEl.querySelector('.heart-count');
        if (heartIcon && heartCount) {
          heartIcon.textContent = '❤️ ';
          heartCount.textContent = `X${heartSystem.maxHearts}`;
        } else {
          figmaHeartEl.textContent = `❤️ X${heartSystem.maxHearts}`;
        }
      }
      
      // 초기 상태 스타일 제거
      figmaHeartEl.classList.remove('hearts-empty', 'heart-decreased');
      return;
    }
    
    // HeartSystem의 updateUI()가 호출되지 않을 경우를 위한 백업 업데이트
    const currentText = figmaHeartEl.textContent;
    const expectedText = `❤️ X${heartSystem.currentHearts}`;
    
    if (!currentText.includes(`X${heartSystem.currentHearts}`)) {
      // HeartSystem의 updateUI 호출로 동기화
      if (typeof heartSystem.updateUI === 'function') {
        heartSystem.updateUI();
      }
    }
  }
  
  /**
   * 이미지 동기화
   */
  syncImages() {
    // Figma 컨테이너들 확인
    const figmaOriginalContainer = document.getElementById('figmaOriginalContainer');
    const figmaModifiedContainer = document.getElementById('figmaModifiedContainer');
    
    // 기존 이미지 요소들 (호환성)
    const originalImg = document.getElementById('originalImage');
    const modifiedImg = document.getElementById('modifiedImage');
    
    if (figmaOriginalContainer && figmaModifiedContainer) {
      // Figma 이미지 요소들 가져오기
      const figmaOriginalImg = figmaOriginalContainer.querySelector('img');
      const figmaModifiedImg = figmaModifiedContainer.querySelector('img');
      
      // 기존 이미지에서 Figma 이미지로 동기화
      if (originalImg && figmaOriginalImg && originalImg.src !== figmaOriginalImg.src) {
        figmaOriginalImg.src = originalImg.src;
        console.log('🔄 원본 이미지 동기화:', originalImg.src);
      }
      
      if (modifiedImg && figmaModifiedImg && modifiedImg.src !== figmaModifiedImg.src) {
        figmaModifiedImg.src = modifiedImg.src;
        console.log('🔄 수정 이미지 동기화:', modifiedImg.src);
      }
      
      // 컨테이너 표시 상태 관리
      if (figmaOriginalImg && figmaOriginalImg.src) {
        figmaOriginalContainer.style.visibility = 'visible';
        figmaOriginalImg.style.display = 'block';
      }
      
      if (figmaModifiedImg && figmaModifiedImg.src) {
        figmaModifiedContainer.style.visibility = 'visible';
        figmaModifiedImg.style.display = 'block';
      }
    }
    
    // 기존 매핑 시스템도 유지 (다른 컨테이너들을 위해)
    Object.entries(this.elementMap.containers).forEach(([figmaId, originalId]) => {
      const figmaContainer = document.getElementById(figmaId);
      const originalContainer = document.getElementById(originalId);
      
      if (figmaContainer && originalContainer && figmaId !== 'figmaOriginalContainer' && figmaId !== 'figmaModifiedContainer') {
        const originalImg = originalContainer.querySelector('img');
        const figmaImg = figmaContainer.querySelector('img');
        
        if (originalImg && figmaImg) {
          // 소스가 다르면 동기화
          if (figmaImg.src !== originalImg.src) {
            figmaImg.src = originalImg.src;
          }
          
          // 표시 상태 동기화
          if (originalImg.style.display === 'none') {
            figmaImg.style.display = 'none';
          } else {
            figmaImg.style.display = 'block';
          }
        }
      }
    });
  }
  
  /**
   * 클릭 이벤트 전달
   */
  forwardClickEvent(figmaEvent, figmaContainer, originalContainer) {
    try {
      // Figma 컨테이너의 클릭 좌표를 원본 컨테이너 좌표로 변환
      const figmaRect = figmaContainer.getBoundingClientRect();
      const originalRect = originalContainer.getBoundingClientRect();
      
      const relativeX = figmaEvent.clientX - figmaRect.left;
      const relativeY = figmaEvent.clientY - figmaRect.top;
      
      // 비율 계산
      const scaleX = originalRect.width / figmaRect.width;
      const scaleY = originalRect.height / figmaRect.height;
      
      // 원본 컨테이너의 절대 좌표 계산
      const originalX = originalRect.left + (relativeX * scaleX);
      const originalY = originalRect.top + (relativeY * scaleY);
      
      // 가상 클릭 이벤트 생성
      const syntheticEvent = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        clientX: originalX,
        clientY: originalY,
        button: figmaEvent.button,
        buttons: figmaEvent.buttons
      });
      
      // 원본 컨테이너의 이미지에 이벤트 전달
      const originalImg = originalContainer.querySelector('img');
      if (originalImg) {
        originalImg.dispatchEvent(syntheticEvent);
        console.log('🎯 클릭 이벤트 전달 완료:', {
          figma: { x: relativeX, y: relativeY },
          original: { x: originalX - originalRect.left, y: originalY - originalRect.top },
          scale: { x: scaleX, y: scaleY }
        });
      }
    } catch (error) {
      console.error('❌ 클릭 이벤트 전달 실패:', error);
    }
  }
  
  /**
   * 게임 상태 변경 처리
   */
  handleGameStateChange(gameState) {
    console.log('🎮 게임 상태 변경 감지:', gameState);
    
    // 게임 시작 버튼 상태 업데이트
    this.updateStartButtonBasedOnGameState();
    
    // 하트 시스템 업데이트 (게임 상태 변경 시)
    this.updateHeartSystemBasedOnGameState();
    
    // 즉시 동기화 실행
    this.syncAllElements();
  }
  
  /**
   * 게임 상태에 따른 하트 시스템 업데이트
   */
  updateHeartSystemBasedOnGameState() {
    if (typeof window.heartSystem === 'undefined') return;
    
    const heartSystem = window.heartSystem;
    
    // 게임이 리셋되었으면 하트 시스템도 리셋
    if (typeof gameState !== 'undefined') {
      if (!gameState.isGameActive && gameState.elapsedTime === 0) {
        heartSystem.reset();
        console.log('💖 게임 리셋에 따른 하트 시스템 리셋');
      }
    }
    
    // UI 업데이트
    heartSystem.updateUI();
  }
  
  /**
   * 게임 상태에 따른 시작 버튼 업데이트
   */
  updateStartButtonBasedOnGameState() {
    if (typeof gameState === 'undefined') return;
    
    if (gameState.isGameActive && !gameState.isPaused) {
      this.updateStartButtonState('playing');
    } else if (gameState.isGameActive && gameState.isPaused) {
      this.updateStartButtonState('ready');
    } else {
      // 게임이 완료되었는지 확인
      if (gameState.foundPoints && gameState.answerPoints && 
          gameState.foundPoints.length === gameState.answerPoints.length) {
        this.updateStartButtonState('completed');
      } else {
        this.updateStartButtonState('ready');
      }
    }
  }
  
  /**
   * 이미지 소스 동기화
   */
  syncImageSources() {
    console.log('🖼️ 이미지 소스 동기화 시작');
    this.syncImages();
  }
  
  /**
   * 리소스 정리
   */
  destroy() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    this.isInitialized = false;
    console.log('🧹 Figma 게임 통합 리소스 정리 완료');
  }
}

// 전역 인스턴스 생성
let figmaGameIntegration = null;

/**
 * Figma 통합 초기화 함수
 */
function initFigmaIntegration() {
  if (!figmaGameIntegration) {
    figmaGameIntegration = new FigmaGameIntegration();
    
    // 전역 참조 설정
    window.figmaGameIntegration = figmaGameIntegration;
  }
  return figmaGameIntegration;
}

/**
 * DOM 로드 완료 시 자동 초기화
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFigmaIntegration);
} else {
  // 이미 로드된 경우 즉시 초기화
  initFigmaIntegration();
}

// 전역 함수 노출
window.initFigmaIntegration = initFigmaIntegration;

console.log('📦 Figma 게임 통합 모듈 로드 완료');