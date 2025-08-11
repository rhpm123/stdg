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
    this.lastScore = 0; // 점수 변화 감지용
    this.lastButtonStates = {}; // 버튼 상태 변화 감지용
    this.lastGameState = null; // 게임 상태 변화 감지용
    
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
        } else if (figmaId === 'figmaHintBtn') {
          this.setupHintButtonHandler(figmaBtn, originalBtn);
        } else if (figmaId === 'figmaFullBtn') {
          this.setupFullscreenButtonHandler(figmaBtn);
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
   * 힌트 버튼 전용 핸들러 설정
   */
  setupHintButtonHandler(figmaHintBtn, originalHintBtn) {
    figmaHintBtn.addEventListener('click', (e) => {
      e.preventDefault();
      console.log('💡 Figma 힌트 버튼 클릭!');
      
      // 게임 상태 확인
      if (typeof gameState === 'undefined' || !gameState.isGameActive || gameState.isPaused) {
        console.log('⚠️ 게임이 비활성화 상태 - 힌트 사용 불가');
        if (typeof showMessage === 'function') {
          showMessage('게임이 진행 중일 때만 힌트를 사용할 수 있습니다.', 'error');
        }
        return;
      }
      
      // 힌트 버튼 상태 확인
      if (figmaHintBtn.disabled) {
        console.log('⚠️ 힌트 버튼이 비활성화됨');
        if (typeof showMessage === 'function') {
          showMessage('힌트를 모두 사용했습니다.', 'warning');
        }
        return;
      }
      
      // 힌트 기능 호출
      try {
        if (typeof showHint === 'function') {
          console.log('🚀 showHint 함수 호출');
          showHint();
          
          // 힌트 사용 후 버튼 상태 업데이트
          this.updateHintButtonState();
        } else {
          throw new Error('showHint 함수를 찾을 수 없습니다.');
        }
      } catch (error) {
        console.error('❌ 힌트 사용 실패:', error);
        if (typeof showMessage === 'function') {
          showMessage('힌트 사용에 실패했습니다.', 'error');
        }
      }
    });
    
    console.log('✅ 힌트 버튼 전용 핸들러 설정 완료');
  }
  
  /**
   * 전체화면 버튼 전용 핸들러 설정
   */
  setupFullscreenButtonHandler(figmaFullBtn) {
    figmaFullBtn.addEventListener('click', (e) => {
      e.preventDefault();
      console.log('🖼️ Figma 전체화면 버튼 클릭!');
      
      try {
        // 전체화면 관리자 확인
        if (typeof window.fullscreenManager !== 'undefined' && window.fullscreenManager) {
          console.log('🚀 fullscreenManager 토글 호출');
          window.fullscreenManager.toggleFullscreen();
        } else {
          console.warn('⚠️ fullscreenManager를 찾을 수 없음 - 대체 방법 사용');
          
          // 대체 방법: 직접 Fullscreen API 호출
          if (document.fullscreenElement) {
            // 전체화면 종료
            document.exitFullscreen().then(() => {
              figmaFullBtn.textContent = 'FULL';
              console.log('🖼️ 전체화면 모드 종료');
            }).catch(err => {
              console.error('❌ 전체화면 종료 실패:', err);
            });
          } else {
            // 전체화면 시작
            const gameContainer = document.querySelector('.figma-game-container') || document.body;
            gameContainer.requestFullscreen().then(() => {
              figmaFullBtn.textContent = 'EXIT';
              console.log('🖼️ 전체화면 모드 시작');
            }).catch(err => {
              console.error('❌ 전체화면 시작 실패:', err);
              if (typeof showMessage === 'function') {
                showMessage('전체화면을 원하시면 F11 키를 눌러주세요!', 'info');
              }
            });
          }
        }
      } catch (error) {
        console.error('❌ 전체화면 전환 실패:', error);
        if (typeof showMessage === 'function') {
          showMessage('전체화면 전환에 실패했습니다.', 'error');
        }
      }
    });
    
    // 전체화면 상태 변경 감지
    document.addEventListener('fullscreenchange', () => {
      this.updateFullscreenButtonState(figmaFullBtn);
    });
    
    console.log('✅ 전체화면 버튼 전용 핸들러 설정 완료');
  }
  
  /**
   * 힌트 버튼 상태 업데이트
   */
  updateHintButtonState() {
    const figmaHintBtn = document.getElementById('figmaHintBtn');
    if (!figmaHintBtn) return;
    
    // 기존 힌트 버튼 상태와 동기화
    const originalHintBtn = document.getElementById('hintBtn');
    if (originalHintBtn) {
      figmaHintBtn.disabled = originalHintBtn.disabled;
      
      // 힌트 개수 정보 추출 시도
      const hintText = originalHintBtn.textContent;
      if (hintText && hintText.includes('(')) {
        // "힌트 (3/5)" 형식에서 숫자 추출
        const match = hintText.match(/\((\d+)\/(\d+)\)/);
        if (match) {
          const remaining = parseInt(match[1]);
          const total = parseInt(match[2]);
          
          if (remaining > 0) {
            figmaHintBtn.textContent = `HINT(${remaining})`;
            figmaHintBtn.classList.remove('disabled');
          } else {
            figmaHintBtn.textContent = 'HINT(0)';
            figmaHintBtn.classList.add('disabled');
          }
        }
      } else {
        figmaHintBtn.textContent = figmaHintBtn.disabled ? 'HINT(0)' : 'HINT';
      }
      
      // 비활성화 시각적 피드백
      if (figmaHintBtn.disabled) {
        figmaHintBtn.style.opacity = '0.5';
        figmaHintBtn.classList.add('disabled');
      } else {
        figmaHintBtn.style.opacity = '1';
        figmaHintBtn.classList.remove('disabled');
      }
    }
    
    console.log('💡 힌트 버튼 상태 업데이트 완료');
  }
  
  /**
   * 전체화면 버튼 상태 업데이트
   */
  updateFullscreenButtonState(figmaFullBtn) {
    if (!figmaFullBtn) return;
    
    const isFullscreen = !!(document.fullscreenElement ||
                          document.webkitFullscreenElement ||
                          document.mozFullScreenElement ||
                          document.msFullscreenElement);
    
    figmaFullBtn.textContent = isFullscreen ? 'EXIT' : 'FULL';
    figmaFullBtn.setAttribute('aria-label', 
      isFullscreen ? '전체화면 종료' : '전체화면 모드');
    
    console.log(`🖼️ 전체화면 버튼 상태: ${isFullscreen ? '활성' : '비활성'}`);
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
    
    // 상태 저장 및 로그 출력 (상태가 변한 경우에만)
    figmaStartBtn.setAttribute('data-current-state', state);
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
              this.handleFigmaImageClick(e, figmaContainer);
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
        }, 5000); // 5초마다 동기화 (무한 로그 방지)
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
    
    // 힌트 버튼은 별도 로직으로 처리
    if (figmaBtn.id === 'figmaHintBtn') {
      this.updateHintButtonState();
      return;
    }
    
    // 전체화면 버튼은 별도 로직으로 처리
    if (figmaBtn.id === 'figmaFullBtn') {
      this.updateFullscreenButtonState(figmaBtn);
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
          // 점수는 별도 동기화 로직으로 처리
          this.syncScoreState(figmaEl, originalText);
        } else if (figmaId === 'figmaHeaderTimer') {
          // 타이머는 updateTimerDisplay()에서 직접 처리하므로 게임 상태 확인만
          this.syncTimerState(figmaEl);
        } else if (figmaId === 'figmaHeaderHearts') {
          // 헤더 하트는 HeartSystem에서 직접 처리하므로 상태 확인만
          this.syncHeartState(figmaEl, 'header');
        } else if (figmaId === 'figmaProgressText') {
          // 진행상황은 별도 동기화 로직으로 처리
          this.syncProgressState(figmaEl, originalText);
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
   * Figma 이미지 클릭 처리
   */
  handleFigmaImageClick(event, figmaContainer) {
    try {
      // 게임 상태 확인
      if (typeof gameState === 'undefined' || !gameState.isGameActive || gameState.isPaused) {
        console.log('⚠️ 게임이 비활성화 상태 - 클릭 무시');
        return;
      }
      
      // 이미지 요소 확인
      const figmaImg = figmaContainer.querySelector('img');
      if (!figmaImg) {
        console.error('❌ Figma 이미지를 찾을 수 없습니다.');
        return;
      }
      
      // Figma 컨테이너의 좌표 정보 계산
      const figmaRect = figmaContainer.getBoundingClientRect();
      const figmaImgRect = figmaImg.getBoundingClientRect();
      
      // 클릭 좌표 계산 (이미지 내 상대 좌표)
      const relativeX = event.clientX - figmaImgRect.left;
      const relativeY = event.clientY - figmaImgRect.top;
      
      console.log('🎯 Figma 클릭 좌표:', {
        container: { x: event.clientX - figmaRect.left, y: event.clientY - figmaRect.top },
        image: { x: relativeX, y: relativeY },
        imageSize: { width: figmaImgRect.width, height: figmaImgRect.height }
      });
      
      // 이미지 영역 내 클릭인지 확인
      if (relativeX < 0 || relativeY < 0 || relativeX > figmaImgRect.width || relativeY > figmaImgRect.height) {
        console.log('⚠️ 이미지 외부 클릭 - 무시');
        return;
      }
      
      // handleImageClick() 함수 호출을 위한 가상 이벤트 생성
      const syntheticEvent = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        clientX: event.clientX,
        clientY: event.clientY,
        button: event.button,
        buttons: event.buttons
      });
      
      // figmaModifiedContainer를 modifiedContainer로 임시 매핑
      this.createTemporaryMapping(figmaContainer, figmaImg, syntheticEvent);
      
    } catch (error) {
      console.error('❌ Figma 이미지 클릭 처리 실패:', error);
    }
  }
  
  /**
   * 임시 매핑 생성 및 handleImageClick 호출
   */
  createTemporaryMapping(figmaContainer, figmaImg, syntheticEvent) {
    // 기존 modifiedContainer와 modifiedImage 백업
    const originalModifiedContainer = document.getElementById('modifiedContainer');
    const originalModifiedImage = document.getElementById('modifiedImage');
    
    // 임시 ID 설정
    const tempContainerId = figmaContainer.id + '_temp';
    const tempImageId = figmaImg.id + '_temp';
    
    // figmaContainer에 임시 매핑 ID 추가
    figmaContainer.setAttribute('data-temp-id', 'modifiedContainer');
    figmaImg.setAttribute('data-temp-id', 'modifiedImage');
    
    // 원본 ID 백업
    if (originalModifiedContainer) {
      originalModifiedContainer.setAttribute('data-backup-id', 'modifiedContainer');
      originalModifiedContainer.id = 'modifiedContainer_backup';
    }
    if (originalModifiedImage) {
      originalModifiedImage.setAttribute('data-backup-id', 'modifiedImage');
      originalModifiedImage.id = 'modifiedImage_backup';
    }
    
    // figma 요소에 임시 ID 적용
    figmaContainer.id = 'modifiedContainer';
    figmaImg.id = 'modifiedImage';
    
    try {
      // handleImageClick 호출
      if (typeof handleImageClick === 'function') {
        console.log('🎯 handleImageClick 호출');
        handleImageClick(syntheticEvent);
      } else {
        console.error('❌ handleImageClick 함수를 찾을 수 없습니다.');
      }
    } catch (error) {
      console.error('❌ handleImageClick 호출 실패:', error);
    } finally {
      // ID 복원
      figmaContainer.id = 'figmaModifiedContainer';
      figmaImg.id = figmaImg.getAttribute('data-original-id') || '';
      
      if (originalModifiedContainer) {
        originalModifiedContainer.id = 'modifiedContainer';
        originalModifiedContainer.removeAttribute('data-backup-id');
      }
      if (originalModifiedImage) {
        originalModifiedImage.id = 'modifiedImage';
        originalModifiedImage.removeAttribute('data-backup-id');
      }
      
      // 임시 속성 제거
      figmaContainer.removeAttribute('data-temp-id');
      figmaImg.removeAttribute('data-temp-id');
    }
  }
  
  /**
   * 클릭 이벤트 전달 (기존 방식 - 호환성 유지)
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
    
    // 정답/오답 처리 상태 확인
    this.checkAnswerEvents();
    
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
   * 점수 상태 동기화
   */
  syncScoreState(figmaScoreEl, originalScore) {
    if (!figmaScoreEl) return;
    
    // gameState가 있으면 직접 사용, 없으면 원본 텍스트 사용
    let currentScore = originalScore || '0';
    
    if (typeof gameState !== 'undefined') {
      currentScore = gameState.score || 0;
    }
    
    // 점수 형식 설정 (🏆 1250)
    const formattedScore = `🏆 ${currentScore}`;
    
    // 점수가 변경되었으면 애니메이션 적용
    if (figmaScoreEl.textContent !== formattedScore) {
      const oldScore = parseInt(figmaScoreEl.textContent.replace(/[^0-9]/g, '')) || 0;
      const newScore = parseInt(currentScore) || 0;
      
      figmaScoreEl.textContent = formattedScore;
      
      // 점수 변화 애니메이션
      if (newScore > oldScore) {
        figmaScoreEl.classList.add('score-increased');
        setTimeout(() => {
          figmaScoreEl.classList.remove('score-increased');
        }, 800);
      } else if (newScore < oldScore) {
        figmaScoreEl.classList.add('score-decreased');
        setTimeout(() => {
          figmaScoreEl.classList.remove('score-decreased');
        }, 600);
      }
      
      console.log(`🏆 점수 업데이트: ${oldScore} → ${newScore}`);
    }
    
    // 게임 시작 전 초기화
    if (typeof gameState !== 'undefined' && !gameState.isGameActive && gameState.elapsedTime === 0) {
      figmaScoreEl.textContent = '🏆 0';
      figmaScoreEl.classList.remove('score-increased', 'score-decreased');
    }
  }
  
  /**
   * 진행상황 상태 동기화  
   */
  syncProgressState(figmaProgressEl, originalProgress) {
    if (!figmaProgressEl) return;
    
    let currentProgress = originalProgress || '0/0';
    
    // gameState가 있으면 직접 계산
    if (typeof gameState !== 'undefined' && gameState.foundPoints && gameState.answerPoints) {
      const found = gameState.foundPoints.length || 0;
      const total = gameState.answerPoints.length || 0;
      currentProgress = `${found}/${total}`;
    }
    
    // 진행상황이 변경되었으면 애니메이션 적용
    if (figmaProgressEl.textContent !== currentProgress) {
      const oldProgress = figmaProgressEl.textContent;
      figmaProgressEl.textContent = currentProgress;
      
      // 진행상황 업데이트 애니메이션
      figmaProgressEl.classList.add('progress-updated');
      setTimeout(() => {
        figmaProgressEl.classList.remove('progress-updated');
      }, 600);
      
      // 진행률에 따른 색상 변경
      if (typeof gameState !== 'undefined' && gameState.foundPoints && gameState.answerPoints) {
        const progressPercentage = (gameState.foundPoints.length / gameState.answerPoints.length) * 100;
        
        // 이전 클래스 제거
        figmaProgressEl.classList.remove('progress-medium', 'progress-high', 'progress-complete');
        
        if (progressPercentage === 100) {
          figmaProgressEl.classList.add('progress-complete');
        } else if (progressPercentage >= 75) {
          figmaProgressEl.classList.add('progress-high');
        } else if (progressPercentage >= 50) {
          figmaProgressEl.classList.add('progress-medium');
        }
      }
      
      console.log(`📊 진행상황 업데이트: ${oldProgress} → ${currentProgress}`);
    }
    
    // 게임 시작 전 초기화
    if (typeof gameState !== 'undefined' && !gameState.isGameActive && gameState.elapsedTime === 0) {
      figmaProgressEl.textContent = '0/0';
      figmaProgressEl.classList.remove('progress-medium', 'progress-high', 'progress-complete', 'progress-updated');
    }
  }
  
  /**
   * 정답/오답 이벤트 확인 및 Figma UI 업데이트
   */
  checkAnswerEvents() {
    if (typeof gameState === 'undefined') return;
    
    // 점수 변화 확인 (정답 시 점수 증가)
    if (gameState.score !== this.lastScore) {
      if (gameState.score > this.lastScore) {
        this.handleCorrectAnswerFeedback();
      }
      this.lastScore = gameState.score;
    }
    
    // 진행 상황 업데이트 (.figma-progress-text)
    if (gameState.foundPoints && gameState.answerPoints) {
      const progressText = `${gameState.foundPoints.length}/${gameState.answerPoints.length}`;
      const figmaProgressText = document.getElementById('figmaProgressText');
      if (figmaProgressText) {
        figmaProgressText.textContent = progressText;
        
        // 진행률에 따른 시각적 피드백
        const progressPercentage = (gameState.foundPoints.length / gameState.answerPoints.length) * 100;
        if (progressPercentage === 100) {
          figmaProgressText.classList.add('progress-complete');
        } else if (progressPercentage >= 75) {
          figmaProgressText.classList.add('progress-high');
        } else if (progressPercentage >= 50) {
          figmaProgressText.classList.add('progress-medium');
        }
      }
    }
    
    // 게임 완료 확인
    if (gameState.foundPoints && gameState.answerPoints && 
        gameState.foundPoints.length === gameState.answerPoints.length) {
      this.handleGameCompleteFeedback();
    }
  }
  
  /**
   * 정답 피드백 처리
   */
  handleCorrectAnswerFeedback() {
    // 점수 표시 애니메이션
    const figmaHeaderScore = document.getElementById('figmaHeaderScore');
    if (figmaHeaderScore) {
      figmaHeaderScore.classList.add('score-increased');
      setTimeout(() => {
        figmaHeaderScore.classList.remove('score-increased');
      }, 800);
    }
    
    // 진행 상황 애니메이션
    const figmaProgressText = document.getElementById('figmaProgressText');
    if (figmaProgressText) {
      figmaProgressText.classList.add('progress-updated');
      setTimeout(() => {
        figmaProgressText.classList.remove('progress-updated');
      }, 600);
    }
    
    console.log('✅ 정답 처리 - Figma UI 피드백 적용');
  }
  
  /**
   * 게임 완료 피드백 처리
   */
  handleGameCompleteFeedback() {
    // 게임 시작 버튼 상태 변경
    this.updateStartButtonState('completed');
    
    // 모든 Figma 통계 요소에 완료 스타일 적용
    const figmaStatItems = document.querySelectorAll('.figma-stat-item');
    figmaStatItems.forEach(item => {
      item.classList.add('game-completed');
    });
    
    // 진행 상황에 완료 스타일 적용
    const figmaProgressText = document.getElementById('figmaProgressText');
    if (figmaProgressText) {
      figmaProgressText.classList.add('progress-complete');
    }
    
    console.log('🎉 게임 완료 - Figma UI 완료 스타일 적용');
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