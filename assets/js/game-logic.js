/**
 * 게임 데이터 로딩 및 이미지 표시 시스템
 * 작성일: 2025-01-17
 * 목적: Supabase에서 이미지 데이터를 가져와 화면에 표시
 */

/**
 * 게임 데이터를 로딩하고 이미지를 화면에 표시하는 메인 함수
 */
async function loadGameData() {
  try {
    console.log('🎮 게임 데이터 로딩 시작...');
    
    // 로딩 상태 표시
    showLoading && showLoading(true, '이미지 데이터 로딩 중...');
    
    // API에서 이미지 세트 가져오기
    const imageSets = await window.fetchImageSets();
    
    if (!imageSets || imageSets.length === 0) {
      throw new Error('이미지 세트 데이터가 없습니다.');
    }
    
    console.log('📦 이미지 세트 로딩 성공:', imageSets.length, '개');
    
    // 첫 번째 이미지 세트 사용
    const currentImageSet = imageSets[0];
    
    // 게임 상태에 현재 이미지 세트 저장
    if (window.gameState) {
      window.gameState.currentImageSet = currentImageSet;
      window.gameState.imageSetId = currentImageSet.id;
    }
    
    // 이미지 요소 가져오기
    const originalImg = document.getElementById('originalImage');
    const modifiedImg = document.getElementById('modifiedImage');
    
    if (!originalImg || !modifiedImg) {
      throw new Error('이미지 요소를 찾을 수 없습니다.');
    }
    
    // 이미지 URL 설정
    originalImg.src = currentImageSet.original_image_url;
    modifiedImg.src = currentImageSet.modified_image_url;
    
    console.log('🖼️ 이미지 URL 설정 완료:', {
      original: currentImageSet.original_image_url,
      modified: currentImageSet.modified_image_url
    });
    
    // 이미지 로딩 완료 후 표시
    await Promise.all([
      waitForImageLoad(originalImg),
      waitForImageLoad(modifiedImg)
    ]);
    
    // 이미지 표시
    originalImg.style.display = 'block';
    modifiedImg.style.display = 'block';
    
    console.log('✅ 이미지 표시 완료!');
    
    // 정답 데이터 로딩
    await loadAnswerData(currentImageSet.id);
    
    // 로딩 상태 해제
    showLoading && showLoading(false);
    
    // 성공 메시지
    showMessage && showMessage('🎮 게임이 준비되었습니다!', 'success');
    
  } catch (error) {
    console.error('❌ 게임 데이터 로딩 실패:', error);
    
    // 로딩 상태 해제
    showLoading && showLoading(false);
    
    // 에러 메시지 표시
    showMessage && showMessage(`게임 로딩 실패: ${error.message}`, 'error');
    
    // 재시도 버튼 표시 (선택적)
    console.log('💡 재시도하려면 새로고침하세요.');
  }
}

/**
 * 이미지 로딩 완료를 기다리는 헬퍼 함수
 */
function waitForImageLoad(img) {
  return new Promise((resolve, reject) => {
    if (img.complete && img.naturalHeight !== 0) {
      resolve();
    } else {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`이미지 로딩 실패: ${img.src}`));
    }
  });
}

/**
 * 정답 데이터를 로딩하는 함수
 */
async function loadAnswerData(imageSetId) {
  try {
    console.log('🎯 정답 데이터 로딩 시작...', imageSetId);
    
    const answerData = await window.fetchAnswerPoints(imageSetId);
    
    if (!answerData || !answerData.regions) {
      throw new Error('정답 데이터가 올바르지 않습니다.');
    }
    
    // 게임 상태에 정답 데이터 저장
    if (window.gameState) {
      window.gameState.answerPoints = answerData.regions;
      window.gameState.foundPoints = [];
      window.gameState.totalAnswers = answerData.regions.length;
    }
    
    console.log('✅ 정답 데이터 로딩 완료:', answerData.regions.length, '개 영역');
    
  } catch (error) {
    console.error('❌ 정답 데이터 로딩 실패:', error);
    throw error;
  }
}

// 전역 함수로 노출
window.loadGameData = loadGameData;
window.loadAnswerData = loadAnswerData;


 * 틀린그림찾기 게임 - 메인 게임 로직
 * 게임의 핵심 동작을 담당합니다.
 */
 
 // 유틸리티 모듈 사용을 위한 대기 (오류 처리 강화)
 waitForModules(['CommonUtils', 'DOMUtils']).then(() => {
  console.log('✅ 게임 로직에서 유틸리티 모듈 사용 가능');
 }).catch((error) => {
  console.error('❌ 모듈 로드 실패:', error);
  
  // 사용자에게 알림 및 오류 로깅
  showUserErrorMessage('모듈 로드에 실패했지만 기본 기능으로 게임을 진행합니다.', true);
  logError('module-load-failure', '모듈 로드 실패: CommonUtils, DOMUtils');
  
  // 기본 기능으로 게임 진행 보장
  window.moduleLoadFailed = true;
  });
 
 // 사용자 오류 메시지 표시 함수
 function showUserErrorMessage(message, isWarning = false) {
  const alertDiv = document.createElement('div');
  alertDiv.className = isWarning ? 'alert alert-warning' : 'alert alert-danger';
  alertDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 9999;
    padding: 15px;
    border-radius: 5px;
    max-width: 300px;
    background: ${isWarning ? '#fff3cd' : '#f8d7da'};
    border: 1px solid ${isWarning ? '#ffeaa7' : '#f5c6cb'};
    color: ${isWarning ? '#856404' : '#721c24'};
    font-size: 14px;
    line-height: 1.4;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  `;
  alertDiv.innerHTML = `
    <div style="font-weight: bold; margin-bottom: 5px;">
      ${isWarning ? '⚠️ 경고' : '❌ 오류'}
    </div>
    <div>${message}</div>
    <button onclick="this.parentElement.remove()" style="
      position: absolute;
      top: 5px;
      right: 10px;
      background: none;
      border: none;
      font-size: 16px;
      cursor: pointer;
      color: inherit;
    ">&times;</button>
  `;
  
  document.body.appendChild(alertDiv);
  
  // 5초 후 자동 제거
  setTimeout(() => {
    if (alertDiv.parentElement) {
      alertDiv.remove();
    }
  }, 5000);
 }
 
 // 오류 로깅 함수
 function logError(errorType, message) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    type: errorType,
    message,
    userAgent: navigator.userAgent,
    url: window.location.href
  };
  
  console.error(`[${timestamp}] ${errorType}: ${message}`);
  
  // 로컬 스토리지에 오류 로그 저장
  try {
    const errorLogs = JSON.parse(localStorage.getItem('game-error-logs') || '[]');
    errorLogs.push(logEntry);
    // 최근 50개만 보관
    if (errorLogs.length > 50) {
      errorLogs.splice(0, errorLogs.length - 50);
    }
    localStorage.setItem('game-error-logs', JSON.stringify(errorLogs));
  } catch (storageError) {
    console.error('오류 로그 저장 실패:', storageError);
  }
 }

// 전역 변수
let debugMode = false;
let showAnswers = false;

/**
 * Orientation 기반 게임 진행 제어
 */

/**
 * 현재 가로모드 여부 확인
 */
function isLandscapeMode() {
  console.log('🔍 isLandscapeMode 함수 호출 시작');
  
  // 현재 화면 정보 수집
  const screenInfo = {
    innerWidth: window.innerWidth,
    innerHeight: window.innerHeight,
    devicePixelRatio: window.devicePixelRatio,
    orientation: window.orientation,
    userAgent: navigator.userAgent.substring(0, 100)
  };
  console.log('📱 현재 화면 정보:', screenInfo);
  
  // 방법 1: OrientationController 사용 (최우선)
  if (typeof window.orientationController !== 'undefined') {
    const controllerResult = window.orientationController.isCurrentlyLandscape();
    console.log('🎯 OrientationController 결과:', {
      exists: true,
      isLandscape: controllerResult,
      controllerState: window.orientationController.getCurrentState ? window.orientationController.getCurrentState() : 'getCurrentState 메서드 없음'
    });
    return controllerResult;
  } else {
    console.log('⚠️ OrientationController 없음 - 폴백 방법 사용');
  }
  
  // 방법 2: CSS 미디어쿼리 사용
  if (window.matchMedia) {
    const mediaQueryResult = window.matchMedia('(orientation: landscape)').matches;
    console.log('🎨 CSS 미디어쿼리 결과:', {
      supports: true,
      isLandscape: mediaQueryResult
    });
    return mediaQueryResult;
  } else {
    console.log('⚠️ matchMedia 지원하지 않음');
  }
  
  // 방법 3: 화면 크기 비교 (최후 폴백)
  const dimensionResult = window.innerWidth > window.innerHeight;
  console.log('📐 화면 크기 비교 결과:', {
    width: window.innerWidth,
    height: window.innerHeight,
    isLandscape: dimensionResult,
    calculation: `${window.innerWidth} > ${window.innerHeight} = ${dimensionResult}`
  });
  
  return dimensionResult;
}

/**
 * 게임 진행 가능 여부 확인
 */
function canStartGame() {
  const isLandscape = isLandscapeMode();
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  
  // 모바일이 아니면 항상 게임 진행 가능
  if (!isMobile) {
    return { canStart: true, reason: 'desktop' };
  }
  
  // 모바일에서는 가로모드일 때만 게임 진행 가능
  if (isLandscape) {
    return { canStart: true, reason: 'landscape-mode' };
  } else {
    return { canStart: false, reason: 'portrait-mode' };
  }
}

/**
 * 게임 버튼 상태 업데이트
 */
function updateGameButtonStates() {
  const gameControl = canStartGame();
  const startBtn = window.DOMUtils ? window.DOMUtils.safeGetElementById('startBtn', '시작 버튼') : document.getElementById('startBtn');
  const resetBtn = window.DOMUtils ? window.DOMUtils.safeGetElementById('resetBtn', '리셋 버튼') : document.getElementById('resetBtn');
  const newGameBtn = window.DOMUtils ? window.DOMUtils.safeGetElementById('newGameBtn', '새 게임 버튼') : document.getElementById('newGameBtn');
  
  if (!startBtn) return; // 버튼이 없으면 종료
  
  if (gameControl.canStart) {
    // 가로모드: 정상적인 게임 버튼 상태
    updateNormalButtonStates();
    hideOrientationMessage();
  } else {
    // 세로모드: 게임 버튼 비활성화
    disableGameButtons();
    showOrientationMessage();
  }
  
  console.log('🎮 게임 버튼 상태 업데이트:', {
    canStart: gameControl.canStart,
    reason: gameControl.reason,
    isLandscape: isLandscapeMode(),
    buttonsDisabled: !gameControl.canStart
  });
}

/**
 * 정상적인 게임 버튼 상태로 복원
 */
function updateNormalButtonStates() {
  const startBtn = document.getElementById('startBtn');
  const resetBtn = document.getElementById('resetBtn');
  const newGameBtn = document.getElementById('newGameBtn');
  
  if (startBtn) {
    startBtn.disabled = !gameState.isGameActive ? false : true;
    startBtn.style.opacity = '1';
    startBtn.style.cursor = 'pointer';
    startBtn.setAttribute('title', '');
  }
  
  if (resetBtn) {
    resetBtn.disabled = false;
    resetBtn.style.opacity = '1';
    resetBtn.style.cursor = 'pointer';
  }
  
  if (newGameBtn) {
    newGameBtn.disabled = false;
    newGameBtn.style.opacity = '1';
    newGameBtn.style.cursor = 'pointer';
  }
  
  // 일시정지된 게임이 있다면 자동 재개
  if (gameState.isGameActive && gameState.isPaused) {
    console.log('📱 가로모드 복귀로 인한 게임 자동 재개');
    resumeGame();
  }
}

/**
 * 게임 버튼 비활성화 (세로모드)
 */
function disableGameButtons() {
  const startBtn = document.getElementById('startBtn');
  const resetBtn = document.getElementById('resetBtn');
  const newGameBtn = document.getElementById('newGameBtn');
  
  if (startBtn) {
    startBtn.disabled = true;
    startBtn.style.opacity = '0.5';
    startBtn.style.cursor = 'not-allowed';
    startBtn.setAttribute('title', '가로모드로 회전하세요');
  }
  
  // 진행 중인 게임이 있다면 일시정지
  if (gameState.isGameActive && !gameState.isPaused) {
    console.log('📱 세로모드 전환으로 인한 게임 자동 일시정지');
    pauseGame();
  }
}

/**
 * 회전 안내 메시지 표시
 */
function showOrientationMessage() {
  // 기존 CSS 오버레이가 자동으로 표시되므로, 추가 메시지만 표시
  if (typeof showMessage === 'function') {
    showMessage('📱 더 나은 게임 경험을 위해 가로모드로 회전해주세요', 'error');
  }
}

/**
 * 회전 안내 메시지 숨김
 */
function hideOrientationMessage() {
  // CSS 오버레이가 자동으로 숨겨지므로 별도 처리 불필요
  console.log('✅ 가로모드로 전환됨 - 게임 진행 가능');
}

/**
 * 게임 데이터 로딩
 */
async function loadGameData() {
  try {
    showLoading(true);
    console.log('🔄 게임 데이터 로딩 시작...');
    
    const imageSetId = getImageSetId();
    console.log('📋 이미지 세트 ID:', imageSetId);
    
    // 이미지 세트 정보 가져오기
    const imageSets = await fetchImageSets();
    const currentSet = imageSets.find(set => set.id.toString() === imageSetId);
    
    if (!currentSet) {
      throw new Error(`이미지 세트 ID ${imageSetId}를 찾을 수 없습니다.`);
    }
    
    // 정답 데이터 가져오기
    const answerData = await fetchAnswerPoints(imageSetId);
    console.log('📊 정답 데이터 로딩 완료:', {
      regions: answerData.regions.length,
      imageSize: `${answerData.image_width}x${answerData.image_height}`,
      samplePoint: answerData.regions[0] ? `(${answerData.regions[0][0].x}, ${answerData.regions[0][0].y})` : 'N/A'
    });
    
    // 게임 상태에 데이터 설정
    setGameData(currentSet, answerData);
    
    // 이미지 표시
    displayImages(currentSet);
    
    showLoading(false);
    showMessage('게임 데이터 로딩 완료!', 'success');
    
  } catch (error) {
    console.error('❌ 게임 데이터 로딩 실패:', error);
    showLoading(false);
    showMessage(`데이터 로딩 실패: ${error.message}`, 'error');
  }
}

/**
 * 이미지 표시
 */
function displayImages(imageSet) {
  // Figma 컨테이너 사용 (새로운 UI)
  const figmaOriginalContainer = document.getElementById('figmaOriginalContainer');
  const figmaModifiedContainer = document.getElementById('figmaModifiedContainer');
  
  // 기존 이미지 요소 (호환성 유지)
  const originalImg = document.getElementById('originalImage');
  const modifiedImg = document.getElementById('modifiedImage');
  const container = document.getElementById('imagesContainer');
  
  console.log('🖼️ 이미지 표시 시작:', {
    figmaOriginal: !!figmaOriginalContainer,
    figmaModified: !!figmaModifiedContainer,
    originalImg: !!originalImg,
    modifiedImg: !!modifiedImg
  });
  
  // Figma 컨테이너가 있으면 새로운 방식 사용
  if (figmaOriginalContainer && figmaModifiedContainer) {
    // Figma 컨테이너 내부의 이미지 요소 가져오기 또는 생성
    let figmaOriginalImg = figmaOriginalContainer.querySelector('img');
    let figmaModifiedImg = figmaModifiedContainer.querySelector('img');
    
    // 이미지 요소가 없으면 생성
    if (!figmaOriginalImg) {
      figmaOriginalImg = document.createElement('img');
      figmaOriginalImg.className = 'game-image figma-game-image';
      figmaOriginalImg.alt = '원본 이미지';
      figmaOriginalImg.style.width = '100%';
      figmaOriginalImg.style.height = '100%';
      figmaOriginalImg.style.objectFit = 'contain';
      figmaOriginalContainer.appendChild(figmaOriginalImg);
    }
    
    if (!figmaModifiedImg) {
      figmaModifiedImg = document.createElement('img');
      figmaModifiedImg.className = 'game-image figma-game-image';
      figmaModifiedImg.alt = '수정된 이미지';
      figmaModifiedImg.style.width = '100%';
      figmaModifiedImg.style.height = '100%';
      figmaModifiedImg.style.objectFit = 'contain';
      figmaModifiedContainer.appendChild(figmaModifiedImg);
    }
    
    // 이미지 URL 설정
    figmaOriginalImg.src = imageSet.original_image_url;
    figmaModifiedImg.src = imageSet.modified_image_url;
    
    // 이미지 로딩 완료 대기
    Promise.all([
      new Promise(resolve => {
        figmaOriginalImg.onload = resolve;
        figmaOriginalImg.onerror = () => resolve();
      }),
      new Promise(resolve => {
        figmaModifiedImg.onload = resolve;
        figmaModifiedImg.onerror = () => resolve();
      })
    ]).then(() => {
      // 이미지 표시
      figmaOriginalImg.style.display = 'block';
      figmaModifiedImg.style.display = 'block';
      
      // 컨테이너 표시
      figmaOriginalContainer.style.visibility = 'visible';
      figmaModifiedContainer.style.visibility = 'visible';
      
      console.log('✅ Figma 이미지 표시 완료');
      
      // 기존 이미지도 호환성을 위해 업데이트 (숨김 상태로)
      if (originalImg && modifiedImg) {
        originalImg.src = imageSet.original_image_url;
        modifiedImg.src = imageSet.modified_image_url;
        originalImg.style.display = 'none';
        modifiedImg.style.display = 'none';
      }
      
      updateUI();
    });
  } else {
    // 기존 방식 사용 (호환성)
    if (!originalImg || !modifiedImg || !container) {
      throw new Error('이미지 요소를 찾을 수 없습니다.');
    }
    
    originalImg.src = imageSet.original_image_url;
    modifiedImg.src = imageSet.modified_image_url;
    
    // 이미지 로딩 완료 대기
    Promise.all([
      new Promise(resolve => {
        originalImg.onload = resolve;
        originalImg.onerror = () => resolve();
      }),
      new Promise(resolve => {
        modifiedImg.onload = resolve;
        modifiedImg.onerror = () => resolve();
      })
    ]).then(() => {
      container.style.display = 'block';
      console.log('🖼️ 기존 이미지 표시 완료');
      updateUI();
    });
  }
}

/**
 * 게임 시작
 */
function startGame() {
  console.log('🚀 [DEBUG] startGame 함수 호출됨!');
  
  // 1단계: Orientation 체크 - 모바일에서 세로모드면 게임 시작 불가
  const gameControl = canStartGame();
  if (!gameControl.canStart) {
    console.log('❌ 게임 시작 차단:', gameControl.reason);
    showMessage('📱 가로모드로 회전한 후 게임을 시작해주세요', 'error');
    
    // 게임 버튼 상태 업데이트
    updateGameButtonStates();
    return;
  }
  
  // 2단계: 게임 데이터 확인
  if (!gameState.currentImageSet || !gameState.answerPoints.length) {
    showMessage('게임 데이터를 먼저 로딩해주세요.', 'error');
    return;
  }
  
  console.log('✅ Orientation 체크 통과 - 게임 시작 진행');
    
  startGameState();
  startTimer();
  
  // 모바일 가로모드에서 풀스크린 진입 시도
  if (typeof window.orientationController !== 'undefined') {
    window.orientationController.enterFullscreenForGame()
      .then(success => {
        if (success) {
          console.log('✅ 게임 시작과 함께 풀스크린 모드 진입 성공');
        } else {
          console.log('ℹ️ 풀스크린 모드 진입 조건 미충족 또는 실패');
        }
      })
      .catch(error => {
        console.warn('⚠️ 풀스크린 모드 진입 중 오류:', error);
      });
  } else {
    console.warn('⚠️ OrientationController를 찾을 수 없음');
  }
  
  // 힌트 시스템 초기화
  if (typeof resetHintSystem === 'function') {
    resetHintSystem();
  }
  
  // 체력바 시스템 초기화 및 시작
  console.log('🔧 체력바 시스템 초기화 시작...');
  if (typeof window.healthBarSystem !== 'undefined') {
    console.log('✅ healthBarSystem 발견! 초기화 및 시작 중...');
    
    // 먼저 초기화
    const initResult = window.healthBarSystem.init();
    console.log('🔧 체력바 초기화 결과:', initResult);
    
    // 초기화 성공 시 시작
    if (initResult) {
      window.healthBarSystem.start();
      console.log('✅ 체력바 시스템 시작 완료');
    } else {
      console.error('❌ 체력바 시스템 초기화 실패');
    }
  } else {
    console.error('❌ healthBarSystem을 찾을 수 없습니다!');
    console.log('🔍 window 객체에서 health 관련 속성 검색:', 
      Object.keys(window).filter(key => key.toLowerCase().includes('health')));
  }
  
  updateUI();
  
  showMessage('게임이 시작되었습니다!', 'success');
  console.log('🎮 게임 시작!');
}
/**
 * 게임 일시정지 (세로모드 전환 시)
 */
function pauseGame() {
  if (!gameState.isGameActive) {
    console.log('⚠️ 게임이 활성화되지 않아 일시정지할 수 없음');
    return;
  }
  
  // 이미 일시정지 상태면 return
  if (gameState.isPaused) {
    console.log('ℹ️ 이미 게임이 일시정지된 상태');
    return;
  }
  
  // 타이머 일시정지
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = null;
  }
  
  // 일시정지 상태 설정
  gameState.isPaused = true;
  
  console.log('⏸️ 게임 일시정지됨 (Orientation 변경으로 인함)');
  
  // UI 업데이트
  if (typeof updateUI === 'function') {
    updateUI();
  }
}

/**
 * 게임 재개 (가로모드 복귀 시)
 */
function resumeGame() {
  if (!gameState.isGameActive) {
    console.log('⚠️ 게임이 활성화되지 않아 재개할 수 없음');
    return;
  }
  
  if (!gameState.isPaused) {
    console.log('ℹ️ 게임이 일시정지된 상태가 아님');
    return;
  }
  
  // 일시정지 해제
  gameState.isPaused = false;
  
  // 타이머 재시작
  if (gameState.gameTime > 0) {
    startTimer();
  }
  
  console.log('▶️ 게임 재개됨 (가로모드 복귀)');
  
  // UI 업데이트
  if (typeof updateUI === 'function') {
    updateUI();
  }
}

/**
  * 게임 리셋
  */
 function resetGame() {
   console.log('🔄 [DEBUG] resetGame 함수 호출됨!');
   console.trace('[DEBUG] resetGame 호출 스택 트레이스:');
   resetGameState();
   removeAnswerPoints();
   
   // 힌트 시스템 초기화
   if (typeof resetHintSystem === 'function') {
     resetHintSystem();
   }
   
   // 체력바 시스템 리셋 및 재초기화
   if (typeof window.healthBarSystem !== 'undefined') {
     window.healthBarSystem.reset();
     // 리셋 후 재초기화
     window.healthBarSystem.init();
     console.log('✅ 체력바 시스템 리셋 및 재초기화 완료');
   }
   
   // 타이머 표시 초기화
   updateTimerDisplay();
   console.log('⏰ 타이머 표시 초기화 완료');
   
   updateUI();
   showMessage('게임이 리셋되었습니다.', 'success');
   console.log('🔄 게임 리셋');
}

/**
 * 타이머 시작
 */
function startTimer() {
  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
  }
  
  // 타이머 초기 표시 (게임 시작 시 00:00으로 시작)
  updateTimerDisplay();
  
  gameState.timerInterval = setInterval(() => {
    if (gameState.isGameActive && !gameState.isPaused) {
      updateElapsedTime();
      updateTimerDisplay();
    }
  }, 1000);
  
  console.log('⏰ 타이머 시작됨');
}

/**
 * 타이머 표시 업데이트
 */
function updateTimerDisplay() {
  // 경과 시간 계산 (MM:SS 형식)
  const minutes = Math.floor(gameState.elapsedTime / 60000);
  const seconds = Math.floor((gameState.elapsedTime % 60000) / 1000);
  const timeText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  // 남은 시간 계산 (경고 표시용)
  const remainingTime = Math.max(0, gameState.timeLimit - gameState.elapsedTime);
  const isWarning = remainingTime <= gameState.timeWarningThreshold;
  
  // 기존 타이머 요소 업데이트 (호환성)
  const timerEl = document.getElementById('timer');
  if (timerEl) {
    timerEl.textContent = timeText;
    
    // 경고 색상 적용
    if (isWarning) {
      timerEl.style.color = '#e74c3c';
      timerEl.style.fontWeight = 'bold';
    } else {
      timerEl.style.color = '';
      timerEl.style.fontWeight = '';
    }
  }
  
  // Figma 헤더 타이머 업데이트
  const figmaHeaderTimer = document.getElementById('figmaHeaderTimer');
  if (figmaHeaderTimer) {
    figmaHeaderTimer.textContent = `⏰ ${timeText}`;
    
    // 경고 색상 적용
    if (isWarning) {
      figmaHeaderTimer.style.color = '#e74c3c';
      figmaHeaderTimer.style.fontWeight = 'bold';
      figmaHeaderTimer.classList.add('timer-warning');
    } else {
      figmaHeaderTimer.style.color = '';
      figmaHeaderTimer.style.fontWeight = '';
      figmaHeaderTimer.classList.remove('timer-warning');
    }
    
    console.log(`⏰ Figma 타이머 업데이트: ${timeText} (경고: ${isWarning})`);
  }
    
    // ✅ 사이드바 타이머 동기화 (새로 추가된 로직)
    if (window.layoutManager && typeof window.layoutManager.syncToSidebar === 'function') {
      window.layoutManager.syncToSidebar('timer', timeText);
      
      // 사이드바 타이머에도 경고 색상 적용
      const sidebarTimerEl = document.getElementById('sidebarTimer');
      if (sidebarTimerEl) {
        if (remainingTime <= gameState.timeWarningThreshold) {
          sidebarTimerEl.style.color = '#e74c3c';
          sidebarTimerEl.style.fontWeight = 'bold';
        } else {
          sidebarTimerEl.style.color = '';
          sidebarTimerEl.style.fontWeight = '';
        }
      }
    }
    
    // 시간 제한 및 체력 감소 처리
    checkTimeLimit();
  }
}

/**
 * 시간 제한 처리
 */
function checkTimeLimit() {
  if (!gameState.isGameActive || gameState.isPaused) return;
  
  const currentTime = gameState.elapsedTime;
  const remainingTime = gameState.timeLimit - currentTime;
  
  // 시간 제한 초과 시 게임 종료
  if (remainingTime <= 0) {
    handleTimeUp();
    return;
  }
  
  // 체력바 시스템이 자동으로 시간에 따른 체력 감소를 처리합니다.
}

/**
 * 시간 초과로 인한 체력 감소 (체력바 시스템으로 대체됨)
 * 이제 체력바 시스템이 자동으로 시간에 따른 체력 감소를 처리합니다.
 */
function applyTimePenalty() {
  // 체력바 시스템이 자동으로 처리하므로 이 함수는 더 이상 사용되지 않습니다.
  // 기존 15초마다 하트 감소 로직은 체력바 시스템의 구간별 하트 감소로 대체되었습니다.
}

/**
 * 시간 종료 처리
 */
function handleTimeUp() {
  gameState.isGameActive = false;
  clearInterval(gameState.timerInterval);
  
  // 풀스크린 모드 해제
  if (typeof window.orientationController !== 'undefined') {
    window.orientationController.exitFullscreen()
      .then(() => {
        console.log('✅ 시간 종료 시 풀스크린 모드 해제 완료');
      })
      .catch(error => {
        console.warn('⚠️ 풀스크린 모드 해제 중 오류:', error);
      });
  }
  
  // 시간 제한 시각화 시스템 정지
  if (typeof window.healthBarSystem !== 'undefined') {
    window.healthBarSystem.stop();
  }
  
  showMessage('⏰ 시간 종료! 게임이 끝났습니다.', 'error');
  console.log('⏰ 시간 제한 도달 - 게임 종료');
  
  // 게임 결과 화면으로 이동
  setTimeout(() => {
    showGameOverModal('시간 종료');
  }, 1500);
}

/**
 * 게임 오버 처리 (체력 소진)
 */
function handleGameOver() {
  gameState.isGameActive = false;
  clearInterval(gameState.timerInterval);
  
  // 풀스크린 모드 해제
  if (typeof window.orientationController !== 'undefined') {
    window.orientationController.exitFullscreen()
      .then(() => {
        console.log('✅ 게임 오버 시 풀스크린 모드 해제 완료');
      })
      .catch(error => {
        console.warn('⚠️ 풀스크린 모드 해제 중 오류:', error);
      });
  }
  
  // 시간 제한 시각화 시스템 정지
  if (typeof window.healthBarSystem !== 'undefined') {
    window.healthBarSystem.stop();
  }
  
  showMessage('💔 체력이 모두 소진되었습니다!', 'error');
  console.log('💔 체력 소진 - 게임 오버');
  
  // 게임 오버 모달 표시
  setTimeout(() => {
    showGameOverModal('체력 소진');
  }, 1500);
}

/**
 * 게임 오버 모달 표시
 */
function showGameOverModal(reason) {
  const existingModal = document.querySelector('.game-over-modal');
  if (existingModal) {
    existingModal.remove();
  }
  
  // 모달 생성
  const modal = document.createElement('div');
  modal.className = 'game-over-modal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2>😭 게임 오버!</h2>
      </div>
      
      <div class="modal-body">
        <div class="game-over-reason">
          <p><strong>종료 사유:</strong> ${reason}</p>
        </div>
        
        <div class="score-summary">
          <div class="score-item">
            <span class="label">최종 점수:</span>
            <span class="value">${gameState.score}점</span>
          </div>
          
          <div class="score-item">
            <span class="label">소요 시간:</span>
            <span class="value">${Math.floor(gameState.elapsedTime / 60000)}분 ${Math.floor((gameState.elapsedTime % 60000) / 1000)}초</span>
          </div>
          
          <div class="score-item">
            <span class="label">찾은 정답:</span>
            <span class="value">${gameState.foundPoints.length}/${gameState.answerPoints.length}</span>
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn-primary" onclick="location.href='../index.html'">🏠 메인메뉴</button>
        <button class="btn-secondary" onclick="location.reload()">🔄 다시 하기</button>
      </div>
    </div>
    <div class="modal-backdrop" onclick="closeGameOverModal()"></div>
  `;
  
  document.body.appendChild(modal);
  
  // 모달 애니메이션
  setTimeout(() => {
    modal.classList.add('show');
  }, 100);
  
  console.log('📺 게임 오버 모달 표시!');
}

/**
 * 게임 오버 모달 닫기
 */
function closeGameOverModal() {
  const modal = document.querySelector('.game-over-modal');
  if (modal) {
    // 즉시 블러 효과 제거
    const backdrop = modal.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.style.backdropFilter = 'none';
      backdrop.style.webkitBackdropFilter = 'none'; // Safari 지원
    }
    
    modal.classList.remove('show');
    setTimeout(() => {
      modal.remove();
    }, 300);
  }
}

/**
 * Figma UI 요소 업데이트
 */
function updateFigmaUIElements() {
  try {
    // FigmaGameIntegration 인스턴스가 있으면 동기화 실행
    if (typeof window.figmaGameIntegration !== 'undefined' && window.figmaGameIntegration) {
      window.figmaGameIntegration.syncAllElements();
    }
    
    // 직접 점수 및 진행상황 업데이트 (백업)
    updateFigmaScore();
    updateFigmaProgress();
    
  } catch (error) {
    console.warn('⚠️ Figma UI 업데이트 중 오류:', error);
  }
}

/**
 * Figma 점수 직접 업데이트
 */
function updateFigmaScore() {
  const figmaHeaderScore = document.getElementById('figmaHeaderScore');
  if (figmaHeaderScore && typeof gameState !== 'undefined') {
    const formattedScore = `🏆 ${gameState.score || 0}`;
    if (figmaHeaderScore.textContent !== formattedScore) {
      figmaHeaderScore.textContent = formattedScore;
    }
  }
}

/**
 * Figma 진행상황 직접 업데이트
 */
function updateFigmaProgress() {
  const figmaProgressText = document.getElementById('figmaProgressText');
  if (figmaProgressText && typeof gameState !== 'undefined' && gameState.foundPoints && gameState.answerPoints) {
    const progressText = `${gameState.foundPoints.length}/${gameState.answerPoints.length}`;
    if (figmaProgressText.textContent !== progressText) {
      figmaProgressText.textContent = progressText;
    }
  }
}

/**
 * UI 업데이트
 */
function updateUI() {
  // 바텀바 요소들 업데이트 (기존 로직 유지)
  
  // 점수 업데이트
  const scoreEl = document.getElementById('score');
  if (scoreEl) scoreEl.textContent = gameState.score;
  
  // 발견한 틀린부분 업데이트
  const foundEl = document.getElementById('found');
  if (foundEl) {
    foundEl.textContent = `${gameState.foundPoints.length}/${gameState.answerPoints.length}`;
  }
  
  // ✅ Figma UI 요소 업데이트
  updateFigmaUIElements();
  
  // 버튼 상태 업데이트
  const startBtn = document.getElementById('startBtn');
  const hintBtn = document.getElementById('hintBtn');
  
  if (startBtn) {
    if (gameState.isGameActive) {
      startBtn.disabled = true;
      
      // 게임 진행 중일 때 힌트 버튼 활성화
      if (hintBtn) {
        hintBtn.disabled = false;
      }
    } else {
      startBtn.disabled = false;
      
      // 게임 비활성 시 힌트 버튼 비활성화
      if (hintBtn) {
        hintBtn.disabled = true;
      }
    }
  }
  
  // ✅ 사이드바 동기화 (새로 추가된 로직)
  if (window.layoutManager && typeof window.layoutManager.syncToSidebar === 'function') {
    // 각 요소별로 개별 동기화
    window.layoutManager.syncToSidebar('score', gameState.score);
    window.layoutManager.syncToSidebar('found', `${gameState.foundPoints.length}/${gameState.answerPoints.length}`);
    
    // 버튼 상태 동기화
    const sidebarStartBtn = document.getElementById('sidebarStartBtn');
    const sidebarHintBtn = document.getElementById('sidebarHintBtn');
    
    if (sidebarStartBtn && startBtn) {
      sidebarStartBtn.disabled = startBtn.disabled;
      sidebarStartBtn.textContent = startBtn.textContent;
    }
    
    if (sidebarHintBtn && hintBtn) {
      sidebarHintBtn.disabled = hintBtn.disabled;
      sidebarHintBtn.textContent = hintBtn.textContent;
    }
    
    console.log('🔗 사이드바 UI 동기화 완료');
  }
}
/**
 * 게임 상태 확인 (모든 정답을 찾았는지)
 */
function checkGameCompletion() {
  if (!gameState.answerPoints) return false;
  
  const totalAnswers = gameState.answerPoints.length;
  const foundAnswers = gameState.foundPoints.length;
  
  console.log('🎯 게임 진행률:', {
    찾은답: foundAnswers,
    전체답: totalAnswers,
    완성여부: foundAnswers === totalAnswers
  });
  
  if (foundAnswers === totalAnswers) {
    console.log('🎉 모든 정답을 찾았습니다!');
    
    // 축하 애니메이션 실행
    setTimeout(() => {
      celebrateAllAnswers();
    }, 500);
    
    return true;
  }
  
  return false;
}

/**
 * 시간 보너스 계산
 * @param {number} elapsedTime - 경과 시간 (밀리초)
 * @returns {number} 시간 보너스 점수
 */
function calculateTimeBonus(elapsedTime) {
  const minutes = elapsedTime / 60000; // 분 단위로 변환
  
  // 3분 이내: 200점 보너스
  // 5분 이내: 100점 보너스  
  // 10분 이내: 50점 보너스
  // 10분 초과: 보너스 없음
  
  if (minutes <= 3) {
    return 200;
  } else if (minutes <= 5) {
    return 100;
  } else if (minutes <= 10) {
    return 50;
  } else {
    return 0;
  }
}

/**
 * 게임 결과 저장
 * @param {Object} result - 게임 결과 데이터
 */
async function saveGameResult(result) {
  try {
    console.log('💾 게임 결과 저장 시도:', result);
    
    // API 호출로 Supabase에 결과 저장
    const response = await fetch('/api/save-game-result', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        imageSetId: result.imageSetId,
        score: result.score,
        elapsedTime: result.elapsedTime,
        foundCount: result.foundCount,
        totalCount: result.totalCount,
        completedAt: new Date().toISOString()
      })
    });
    
    if (response.ok) {
      console.log('✅ 게임 결과 저장 성공');
    } else {
      console.warn('⚠️ 게임 결과 저장 실패:', response.statusText);
    }
    
  } catch (error) {
    console.error('❌ 게임 결과 저장 오류:', error);
    // 오류가 발생해도 게임은 계속 진행
  }
}

/**
 * 게임 완료 모달 표시
 * @param {number} finalScore - 최종 점수
 * @param {string} timeString - 소요 시간 문자열
 * @param {number} timeBonus - 시간 보너스
 */
function showGameCompleteModal(finalScore, timeString, timeBonus) {
  const existingModal = document.querySelector('.game-complete-modal');
  if (existingModal) {
    existingModal.remove();
  }
  
  // 모달 생성
  const modal = document.createElement('div');
  modal.className = 'game-complete-modal';
  modal.innerHTML = `
    <div class="modal-content">
      <div class="modal-header">
        <h2>🏆 게임 완료!</h2>
      </div>
      
      <div class="modal-body">
        <div class="score-summary">
          <div class="score-item">
            <span class="label">최종 점수:</span>
            <span class="value final-score">${finalScore}점</span>
          </div>
          
          <div class="score-item">
            <span class="label">소요 시간:</span>
            <span class="value">${timeString}</span>
          </div>
          
          ${timeBonus > 0 ? `
          <div class="score-item bonus">
            <span class="label">시간 보너스:</span>
            <span class="value">+${timeBonus}점</span>
          </div>
          ` : ''}
          
          <div class="score-item">
            <span class="label">정답률:</span>
            <span class="value">${Math.round((gameState.foundPoints.length / gameState.answerPoints.length) * 100)}%</span>
          </div>
        </div>
        
        <div class="achievement-text">
          ${getAchievementMessage(finalScore, timeBonus)}
        </div>
      </div>
      
      <div class="modal-footer">
        <button class="btn-primary" onclick="location.href='../index.html'">🏠 메인메뉴</button>
        <button class="btn-secondary" onclick="location.reload()">🔄 다시 하기</button>
        <button class="btn-success" onclick="playNextGame()">➡️ 다음 게임</button>
      </div>
    </div>
    <div class="modal-backdrop" onclick="closeGameCompleteModal()"></div>
  `;
  
  document.body.appendChild(modal);
  
  // 모달 애니메이션
  setTimeout(() => {
    modal.classList.add('show');
  }, 100);
  
  console.log('🎆 게임 완료 모달 표시!');
}

/**
 * 성취 메시지 생성
 */
function getAchievementMessage(finalScore, timeBonus) {
  if (timeBonus >= 200) {
    return '🎆 환상적입니다! 속도의 마스터!';
  } else if (timeBonus >= 100) {
    return '🚀 종음! 빠른 반응속도를 보여주셨네요!';
  } else if (timeBonus >= 50) {
    return '👍 좋아요! 꿀한 속도로 완성하셨네요!';
  } else if (finalScore >= gameState.answerPoints.length * 100) {
    return '🎯 완벽! 모든 정답을 찾으셨네요!';
  } else {
    return ' 수고하셨습니다! 다음에는 더 빠르게 도전해보세요!';
  }
}

/**
 * 모달 닫기
 */
function closeGameCompleteModal() {
  const modal = document.querySelector('.game-complete-modal');
  if (modal) {
    // 즉시 블러 효과 제거
    const backdrop = modal.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.style.backdropFilter = 'none';
      backdrop.style.webkitBackdropFilter = 'none'; // Safari 지원
    }
    
    modal.classList.remove('show');
    setTimeout(() => {
      modal.remove();
    }, 300);
  }
}

/**
 * 다음 게임 시작
 */
function playNextGame() {
  // 다음 이미지 세트 ID 찾기
  const currentId = parseInt(getImageSetId());
  const nextId = currentId + 1;
  
  // 다음 게임으로 이동
  window.location.href = `game-play.html?id=${nextId}`;
}

// 게임 로직 모듈 - 핵심 함수들을 체계적으로 관리
const gameLogic = {
  // 게임 데이터 및 초기화
  loadGameData,
  startGame,
  resetGame,
  displayImages,
  
  // 게임 상태 제어
  pauseGame,
  resumeGame,
  canStartGame,
  
  // 타이머 및 UI
  startTimer,
  updateTimerDisplay,
  updateUI,
  checkGameCompletion,
  
  // 방향 제어
  isLandscapeMode,
  showOrientationMessage,
  hideOrientationMessage,
  updateGameButtonStates,
  
  // 게임 종료 및 결과
  handleGameOver,
  calculateTimeBonus,
  saveGameResult,
  showGameCompleteModal,
  closeGameCompleteModal,
  playNextGame
};

// 전역 접근 보장 시스템
if (typeof window !== 'undefined') {
  // 핵심 함수들을 안전하게 전역에 노출
  window.loadGameData = loadGameData;
  window.startGame = startGame;
  window.resetGame = resetGame;
  window.pauseGame = pauseGame;
  window.resumeGame = resumeGame;
  window.canStartGame = canStartGame;
  window.isLandscapeMode = isLandscapeMode;
  window.showOrientationMessage = showOrientationMessage;
  window.hideOrientationMessage = hideOrientationMessage;
  window.updateGameButtonStates = updateGameButtonStates;
  window.playNextGame = playNextGame;
  
  // 모듈 객체도 전역에 노출
  window.gameLogic = gameLogic;
  console.log('✅ gameLogic 모듈이 전역에 등록되었습니다!', Object.keys(gameLogic));
  
  // 새로운 모듈 로더 시스템에 등록 (의존성 명시)
  if (typeof registerModule === 'function') {
    registerModule('gameLogic', gameLogic, ['gameState', 'healthBarSystem']);
    console.log('🔧 gameLogic이 모듈 로더에 등록되었습니다.');
  }
}

// Node.js 환경 지원
if (typeof module !== 'undefined' && module.exports) {
  module.exports = gameLogic;
}