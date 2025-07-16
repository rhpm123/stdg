/**
 * 이미지 비교 - UI 제어 로직 모듈
 * 
 * @author Shrimp Task Manager
 * @version 1.0.0
 */

class ImageComparisonUI {
  constructor() {
    this.elements = {};
    this.gameState = {
      points: [],
      imageWidth: 0,
      imageHeight: 0,
      allRegions: [],
      originalRegions: [],
      differenceMap: null,
      answerRegions: [],
      foundAnswers: [],
      gameMode: false
    };
    this.initialized = false;
  }

  /**
   * UI 초기화
   */
  init() {
    if (this.initialized) return;
    
    this.initializeElements();
    this.attachEventListeners();
    this.loadStoredSettings();
    this.initialized = true;
    
    console.log('✅ ImageComparisonUI 초기화 완료');
  }

  /**
   * DOM 요소 초기화
   */
  initializeElements() {
    this.elements = {
      // 컨테이너
      originalContainer: document.getElementById('original-container'),
      modifiedContainer: document.getElementById('modified-container'),
      
      // 이미지
      originalImage: document.getElementById('original-image'),
      modifiedImage: document.getElementById('modified-image'),
      
      // 파일 업로드
      originalFileInput: document.getElementById('original-file'),
      modifiedFileInput: document.getElementById('modified-file'),
      useDefaultUrlsBtn: document.getElementById('use-default-urls'),
      
      // 컨트롤
      detectDifferencesBtn: document.getElementById('detect-differences'),
      clearPointsBtn: document.getElementById('clear-points'),
      removeLastBtn: document.getElementById('remove-last'),
      savePointsBtn: document.getElementById('save-points'),
      
      // 설정
      diffThreshold: document.getElementById('diff-threshold'),
      thresholdValue: document.getElementById('threshold-value'),
      minArea: document.getElementById('min-area'),
      minAreaValue: document.getElementById('min-area-value'),
      mergeDistance: document.getElementById('merge-distance'),
      mergeDistanceValue: document.getElementById('merge-distance-value'),
      
      // 표시 모드
      displayCircleRadio: document.getElementById('display-circle'),
      displayPixelRadio: document.getElementById('display-pixel'),
      displayPreMergeRadio: document.getElementById('display-pre-merge'),
      displayBothRadio: document.getElementById('display-both'),
      
      // 게임 모드
      gameSection: document.getElementById('game-section'),
      startGameBtn: document.getElementById('start-game'),
      showAnswersBtn: document.getElementById('show-answers'),
      foundCountElem: document.getElementById('found-count'),
      totalCountElem: document.getElementById('total-count'),
      progressFill: document.getElementById('progress-fill'),
      
      // 정답 표시 모드
      answerExactRadio: document.getElementById('answer-exact'),
      answerOutlineRadio: document.getElementById('answer-outline'),
      answerOutlineDotsRadio: document.getElementById('answer-outline-dots'),
      
      // 데이터베이스
      saveToDatabaseBtn: document.getElementById('save-to-database'),
      imageSetIdInput: document.getElementById('image-set-id'),
      testConnectionBtn: document.getElementById('test-connection'),
      createTablesBtn: document.getElementById('create-tables'),
      loadImageSetsBtn: document.getElementById('load-image-sets'),
      connectionStatus: document.getElementById('connection-status'),
      imageSetsPanel: document.getElementById('image-sets-panel'),
      imageSetsContainer: document.getElementById('image-sets-container'),
      
      // 기타
      pointsData: document.getElementById('points-data'),
      detectionStatus: document.getElementById('detection-status'),
      analysisCanvas: document.getElementById('analysis-canvas'),
      resultCanvas: document.getElementById('result-canvas'),
      colorLegend: document.getElementById('color-legend')
    };
  }

  /**
   * 이벤트 리스너 연결
   */
  attachEventListeners() {
    // 파일 업로드 이벤트
    this.elements.originalFileInput?.addEventListener('change', (e) => this.handleFileUpload(e, 'original'));
    this.elements.modifiedFileInput?.addEventListener('change', (e) => this.handleFileUpload(e, 'modified'));
    this.elements.useDefaultUrlsBtn?.addEventListener('click', () => this.loadDefaultImages());
    
    // 설정 슬라이더 이벤트
    this.elements.diffThreshold?.addEventListener('input', (e) => this.updateThresholdValue(e));
    this.elements.minArea?.addEventListener('input', (e) => this.updateMinAreaValue(e));
    this.elements.mergeDistance?.addEventListener('input', (e) => this.updateMergeDistanceValue(e));
    
    // 버튼 이벤트
    this.elements.detectDifferencesBtn?.addEventListener('click', () => this.detectDifferences());
    this.elements.clearPointsBtn?.addEventListener('click', () => this.clearPoints());
    this.elements.removeLastBtn?.addEventListener('click', () => this.removeLastPoint());
    this.elements.savePointsBtn?.addEventListener('click', () => this.savePoints());
    
    // 표시 모드 변경 이벤트
    [this.elements.displayCircleRadio, this.elements.displayPixelRadio, 
     this.elements.displayPreMergeRadio, this.elements.displayBothRadio].forEach(radio => {
      radio?.addEventListener('change', () => this.updateDisplayMode());
    });
    
    // 게임 모드 이벤트
    this.elements.startGameBtn?.addEventListener('click', () => this.startGame());
    this.elements.showAnswersBtn?.addEventListener('click', () => this.showAnswers());
    
    // 이미지 클릭 이벤트 (게임 모드)
    this.elements.modifiedImage?.addEventListener('click', (e) => this.handleImageClick(e));
    
    // 데이터베이스 이벤트
    this.elements.saveToDatabaseBtn?.addEventListener('click', () => this.saveToDatabaseBtn());
    this.elements.testConnectionBtn?.addEventListener('click', () => this.testConnection());
    this.elements.createTablesBtn?.addEventListener('click', () => this.createTables());
    this.elements.loadImageSetsBtn?.addEventListener('click', () => this.loadImageSets());
    
    // 이미지 로드 이벤트
    this.elements.originalImage?.addEventListener('load', () => this.updateImageDimensions());
    this.elements.modifiedImage?.addEventListener('load', () => this.updateImageDimensions());
  }

  /**
   * 파일 업로드 처리
   */
  handleFileUpload(event, type) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const imageElement = type === 'original' ? this.elements.originalImage : this.elements.modifiedImage;
      if (imageElement) {
        imageElement.crossOrigin = "anonymous";
        imageElement.src = e.target.result;
        console.log(`${type} 이미지 로드됨`);
      }
    };
    reader.readAsDataURL(file);
  }

  /**
   * 기본 이미지 로드
   */
  async loadDefaultImages() {
    try {
      const response = await fetch('/api/config');
      const config = await response.json();
      
      if (config.defaultImages) {
        this.elements.originalImage.crossOrigin = "anonymous";
        this.elements.modifiedImage.crossOrigin = "anonymous";
        
        this.elements.originalImage.src = config.defaultImages.original;
        this.elements.modifiedImage.src = config.defaultImages.modified;
        
        console.log('기본 이미지 로드됨');
      }
    } catch (error) {
      console.error('기본 이미지 로드 실패:', error);
      this.elements.detectionStatus.textContent = '기본 이미지 로드 실패: ' + error.message;
    }
  }

  /**
   * 이미지 크기 업데이트
   */
  updateImageDimensions() {
    if (this.elements.originalImage && this.elements.modifiedImage) {
      if (this.elements.originalImage.naturalWidth > 0 && this.elements.modifiedImage.naturalWidth > 0) {
        this.gameState.imageWidth = this.elements.originalImage.naturalWidth;
        this.gameState.imageHeight = this.elements.originalImage.naturalHeight;
        
        console.log('이미지 크기 업데이트:', {
          width: this.gameState.imageWidth,
          height: this.gameState.imageHeight
        });
      }
    }
  }

  /**
   * 슬라이더 값 업데이트
   */
  updateThresholdValue(event) {
    if (this.elements.thresholdValue) {
      this.elements.thresholdValue.textContent = event.target.value;
    }
  }

  updateMinAreaValue(event) {
    if (this.elements.minAreaValue) {
      this.elements.minAreaValue.textContent = event.target.value;
    }
  }

  updateMergeDistanceValue(event) {
    if (this.elements.mergeDistanceValue) {
      this.elements.mergeDistanceValue.textContent = event.target.value;
    }
  }

  /**
   * 차이점 감지
   */
  async detectDifferences() {
    if (!this.elements.originalImage || !this.elements.modifiedImage) {
      this.elements.detectionStatus.textContent = '이미지를 먼저 로드해주세요.';
      return;
    }

    if (this.gameState.imageWidth === 0 || this.gameState.imageHeight === 0) {
      this.elements.detectionStatus.textContent = '이미지가 아직 로드되지 않았습니다.';
      return;
    }

    this.elements.detectionStatus.textContent = '차이점 감지 중...';

    try {
      const options = {
        threshold: parseInt(this.elements.diffThreshold.value),
        minAreaSize: parseInt(this.elements.minArea.value),
        maxMergeDistance: parseInt(this.elements.mergeDistance.value)
      };

      const result = await window.imageComparisonCore.detectDifferences(
        this.elements.originalImage,
        this.elements.modifiedImage,
        options
      );

      if (!result || result.count === 0) {
        this.elements.detectionStatus.textContent = '차이점을 찾을 수 없습니다.';
        return;
      }

      // 결과 저장
      this.gameState.allRegions = result.regions;
      this.gameState.originalRegions = result.originalRegions;
      this.gameState.differenceMap = result.differenceMap;

      // 결과 표시
      this.displayResults(result);

      // 게임 섹션 활성화
      if (this.elements.gameSection) {
        this.elements.gameSection.style.display = 'block';
      }

      this.elements.detectionStatus.textContent = `${result.count}개의 차이점이 감지되었습니다 (총 ${result.pixelCount}개 픽셀).`;

    } catch (error) {
      console.error('차이점 감지 오류:', error);
      this.elements.detectionStatus.textContent = '차이점 감지 중 오류가 발생했습니다: ' + error.message;
    }
  }

  /**
   * 결과 표시
   */
  displayResults(result) {
    if (!window.imageComparisonDisplay) return;

    const displayMode = this.getSelectedDisplayMode();
    window.imageComparisonDisplay.displayDifferences(
      result,
      this.elements.modifiedContainer,
      this.elements.modifiedImage,
      displayMode
    );
  }

  /**
   * 표시 모드 업데이트
   */
  updateDisplayMode() {
    if (this.gameState.allRegions.length > 0) {
      const result = {
        count: this.gameState.allRegions.length,
        regions: this.gameState.allRegions,
        originalRegions: this.gameState.originalRegions,
        differenceMap: this.gameState.differenceMap
      };
      this.displayResults(result);
    }
  }

  /**
   * 선택된 표시 모드 가져오기
   */
  getSelectedDisplayMode() {
    if (this.elements.displayCircleRadio?.checked) return 'circle';
    if (this.elements.displayPixelRadio?.checked) return 'pixel';
    if (this.elements.displayPreMergeRadio?.checked) return 'pre-merge';
    if (this.elements.displayBothRadio?.checked) return 'both';
    return 'circle';
  }

  /**
   * 게임 시작
   */
  startGame() {
    if (this.gameState.allRegions.length === 0) {
      console.warn('⚠️ 게임 시작 불가: 먼저 자동으로 틀린 부분을 찾거나 데이터베이스에서 이미지 세트를 로드해주세요!');
      return;
    }

    // 게임 모드 시작
    this.gameState.gameMode = true;
    this.gameState.answerRegions = [...this.gameState.allRegions];
    this.gameState.foundAnswers = new Array(this.gameState.answerRegions.length).fill(false);

    // UI 업데이트
    this.updateGameUI();

    // 화면 초기화
    this.clearPoints();

    // 버튼 상태 변경
    if (this.elements.startGameBtn) {
      this.elements.startGameBtn.textContent = '게임 재시작';
    }
    if (this.elements.showAnswersBtn) {
      this.elements.showAnswersBtn.style.display = 'inline-block';
    }

    // 힌트 버튼 추가
    this.addHintButton();

    this.elements.detectionStatus.textContent = '게임 모드가 시작되었습니다. 틀린 부분을 클릭하여 찾아보세요!';
  }

  /**
   * 게임 UI 업데이트
   */
  updateGameUI() {
    if (this.elements.totalCountElem) {
      this.elements.totalCountElem.textContent = this.gameState.answerRegions.length;
    }
    if (this.elements.foundCountElem) {
      this.elements.foundCountElem.textContent = '0';
    }
    if (this.elements.progressFill) {
      this.elements.progressFill.style.width = '0%';
    }
  }

  /**
   * 힌트 버튼 추가
   */
  addHintButton() {
    const existingBtn = document.getElementById('show-hint-btn');
    if (existingBtn) return;

    const showHintBtn = document.createElement('button');
    showHintBtn.id = 'show-hint-btn';
    showHintBtn.textContent = '힌트 보기';
    showHintBtn.style.marginTop = '15px';
    showHintBtn.style.marginLeft = '10px';
    showHintBtn.addEventListener('click', () => this.showHint());

    if (this.elements.showAnswersBtn) {
      this.elements.showAnswersBtn.parentNode.insertBefore(showHintBtn, this.elements.showAnswersBtn.nextSibling);
    }
  }

  /**
   * 힌트 표시
   */
  showHint() {
    if (!window.imageComparisonDisplay) return;

    const rect = this.elements.modifiedImage.getBoundingClientRect();
    const scaleX = rect.width / this.gameState.imageWidth;
    const scaleY = rect.height / this.gameState.imageHeight;

    window.imageComparisonDisplay.showHintMap(
      this.gameState.answerRegions,
      this.gameState.foundAnswers,
      scaleX,
      scaleY,
      this.elements.modifiedContainer
    );
  }

  /**
   * 이미지 클릭 처리 (게임 모드)
   */
  handleImageClick(event) {
    if (!this.gameState.gameMode) return;

    const rect = this.elements.modifiedImage.getBoundingClientRect();
    const scaleX = this.gameState.imageWidth / rect.width;
    const scaleY = this.gameState.imageHeight / rect.height;

    const clickX = Math.round((event.clientX - rect.left) * scaleX);
    const clickY = Math.round((event.clientY - rect.top) * scaleY);

    // 정답 영역 확인
    for (let i = 0; i < this.gameState.answerRegions.length; i++) {
      if (this.gameState.foundAnswers[i]) continue;

      const region = this.gameState.answerRegions[i];
      const isHit = region.some(pixel => 
        Math.abs(pixel.x - clickX) <= 5 && Math.abs(pixel.y - clickY) <= 5
      );

      if (isHit) {
        this.gameState.foundAnswers[i] = true;
        this.showCorrectAnswer(i);
        this.updateGameProgress();
        break;
      }
    }
  }

  /**
   * 정답 표시
   */
  showCorrectAnswer(index) {
    if (!window.imageComparisonDisplay) return;

    const rect = this.elements.modifiedImage.getBoundingClientRect();
    const scaleX = rect.width / this.gameState.imageWidth;
    const scaleY = rect.height / this.gameState.imageHeight;

    const answerMode = this.getSelectedAnswerMode();
    const region = this.gameState.answerRegions[index];

    if (answerMode === 'exact') {
      window.imageComparisonDisplay.showExactAnswer(region, scaleX, scaleY, this.elements.modifiedContainer, index);
    } else if (answerMode === 'outline') {
      window.imageComparisonDisplay.showOutlineAnswer(region, scaleX, scaleY, this.elements.modifiedContainer, index);
    } else if (answerMode === 'outline-dots') {
      window.imageComparisonDisplay.showOutlineDotsAnswer(region, scaleX, scaleY, this.elements.modifiedContainer, index);
    }
  }

  /**
   * 선택된 정답 표시 모드 가져오기
   */
  getSelectedAnswerMode() {
    if (this.elements.answerExactRadio?.checked) return 'exact';
    if (this.elements.answerOutlineRadio?.checked) return 'outline';
    if (this.elements.answerOutlineDotsRadio?.checked) return 'outline-dots';
    return 'exact';
  }

  /**
   * 게임 진행 상황 업데이트
   */
  updateGameProgress() {
    const foundCount = this.gameState.foundAnswers.filter(found => found).length;
    const totalCount = this.gameState.answerRegions.length;
    const progress = (foundCount / totalCount) * 100;

    if (this.elements.foundCountElem) {
      this.elements.foundCountElem.textContent = foundCount;
    }
    if (this.elements.progressFill) {
      this.elements.progressFill.style.width = progress + '%';
    }

    if (foundCount === totalCount) {
      this.elements.detectionStatus.textContent = '🎉 축하합니다! 모든 차이점을 찾았습니다!';
      this.gameState.gameMode = false;
    }
  }

  /**
   * 정답 보기
   */
  showAnswers() {
    if (!window.imageComparisonDisplay) return;

    const rect = this.elements.modifiedImage.getBoundingClientRect();
    const scaleX = rect.width / this.gameState.imageWidth;
    const scaleY = rect.height / this.gameState.imageHeight;

    const answerMode = this.getSelectedAnswerMode();
    window.imageComparisonDisplay.showAnswerRegions(
      this.gameState.answerRegions,
      scaleX,
      scaleY,
      this.elements.modifiedContainer,
      answerMode
    );

    this.elements.detectionStatus.textContent = '모든 정답이 표시되었습니다.';
  }

  /**
   * 점 지우기
   */
  clearPoints() {
    if (window.imageComparisonDisplay) {
      window.imageComparisonDisplay.clearDisplay(this.elements.modifiedContainer);
    }
    this.gameState.points = [];
    if (this.elements.pointsData) {
      this.elements.pointsData.value = '';
    }
  }

  /**
   * 마지막 점 제거
   */
  removeLastPoint() {
    if (this.gameState.points.length > 0) {
      this.gameState.points.pop();
      this.updatePointsDisplay();
    }
  }

  /**
   * 점 저장
   */
  savePoints() {
    if (this.elements.pointsData) {
      this.elements.pointsData.value = JSON.stringify(this.gameState.points, null, 2);
    }
  }

  /**
   * 점 표시 업데이트
   */
  updatePointsDisplay() {
    // 점 표시 업데이트 로직
    if (this.elements.pointsData) {
      this.elements.pointsData.value = JSON.stringify(this.gameState.points, null, 2);
    }
  }

  /**
   * 저장된 설정 로드
   */
  loadStoredSettings() {
    if (this.elements.imageSetIdInput && localStorage.getItem('imageSetId')) {
      this.elements.imageSetIdInput.value = localStorage.getItem('imageSetId');
    }
  }

  /**
   * 데이터베이스 관련 메서드들 (기본 구현)
   */
  async saveToDatabaseBtn() {
    console.log('데이터베이스 저장 기능 - 구현 필요');
  }

  async testConnection() {
    console.log('데이터베이스 연결 테스트 - 구현 필요');
  }

  async createTables() {
    console.log('테이블 생성 기능 - 구현 필요');
  }

  async loadImageSets() {
    console.log('이미지 세트 로드 기능 - 구현 필요');
  }

  /**
   * 상태 재설정
   */
  reset() {
    this.gameState = {
      points: [],
      imageWidth: 0,
      imageHeight: 0,
      allRegions: [],
      originalRegions: [],
      differenceMap: null,
      answerRegions: [],
      foundAnswers: [],
      gameMode: false
    };

    if (this.elements.pointsData) {
      this.elements.pointsData.value = '';
    }
    if (this.elements.detectionStatus) {
      this.elements.detectionStatus.textContent = '';
    }
    if (this.elements.gameSection) {
      this.elements.gameSection.style.display = 'none';
    }
  }
}

// 전역 인스턴스 생성 및 초기화
let imageComparisonUI = null;

// 브라우저 환경에서 전역 접근 제공
if (typeof window !== 'undefined') {
  // DOM 로드 완료 후 초기화
  document.addEventListener('DOMContentLoaded', function() {
    imageComparisonUI = new ImageComparisonUI();
    imageComparisonUI.init();
    
    window.imageComparisonUI = imageComparisonUI;
    window.ImageComparisonUI = ImageComparisonUI;
    
    // GameModuleLoader 시스템에 등록
    if (typeof registerModule === 'function') {
      registerModule('imageComparisonUI', imageComparisonUI, ['imageComparisonCore', 'imageComparisonDisplay']);
      console.log('🔧 imageComparisonUI가 모듈 로더에 등록되었습니다.');
    }
    
    console.log('✅ ImageComparisonUI 모듈이 로드되었습니다.');
  });
}

// Node.js 환경 지원
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ImageComparisonUI };
} 