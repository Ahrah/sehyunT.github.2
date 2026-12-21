// 2027학년도 수시 기록. 입학처 모집요강과 면접 공지 기준.
export const daeipArchive = {
  "overview": [
    {
      "label": "일반대 수시 원서접수",
      "date": "2026. 9.7(월)~9.11(금)",
      "note": "대학별로 이 기간 중 3일 이상 접수. KAIST는 자체 일정.",
      "href": "https://www.kcue.or.kr/_upload/news/2024/08/28/application_265968c42011a9c86b67e4773c2d3dda.pdf#page=38",
      "sourceLabel": "대교협 전형 기본사항"
    },
    {
      "label": "수시 면접",
      "date": "2026. 10.25(일)~12.13(일)",
      "note": "아래 14개 대학에 수록한 면접일 기준. 대학·전형별 지정일은 아래 참고.",
      "href": "#daeip-universities",
      "sourceLabel": "대학별 면접일"
    },
    {
      "label": "대학수학능력시험",
      "date": "2026. 11.19(목)",
      "note": "2027학년도 수능 성적 통지 12.11(금).",
      "href": "https://www.korea.kr/briefing/policyBriefingView.do?newsId=156752001",
      "sourceLabel": "한국교육과정평가원 발표"
    }
  ],
  "note": "2027학년도 수시 원서접수·면접 기록입니다. 학생부교과와 학생부종합만 비교합니다. KAIST는 교과전형 대신 자체 수시 중 서류·면접 중심 전형을 별도로 표시했습니다. 수능최저는 모집단위에 따라 다르며, 응시과목 지정·탐구 반영·개인별 입실 시각은 대학 원문을 확인하세요.",
  "schools": [
    {
      "id": "snu",
      "name": "서울대",
      "apply": "9.7(월) 10:00~9.9(수) 18:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://admission.snu.ac.kr/webdata/admission/files/2027susi.pdf"
        }
      ],
      "tracks": [
        {
          "name": "학생부교과",
          "interview": "해당 전형 없음",
          "minimum": "해당 없음"
        },
        {
          "name": "학종 지역균형",
          "interview": "12.4(금) / 의예·수의예 12.5(토)",
          "minimum": "국·수·영·탐(2과목 평균) 중 3개 합 7 이내. 모집단위별 응시영역 충족."
        },
        {
          "name": "학종 일반",
          "interview": "11.27(금) / 의예·수의예·치의학 11.28(토) / 국악과 12.5(토)",
          "minimum": "없음. 단, 디자인과는 국·수·영·탐(2과목 평균) 중 3개 합 7 이내(해외 고교 전 과정 이수자는 미적용)."
        },
        {
          "name": "학종 기회균형특별전형(사회통합)",
          "interview": "12.4(금) / 의예·수의예·음악대학 12.5(토)",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "yonsei",
      "name": "연세대 서울",
      "apply": "9.7(월) 10:00~9.9(수) 17:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://admission.yonsei.ac.kr/seoul/upload/guide/20260529204109T8NZNJ.PDF#page=8"
        },
        {
          "label": "최종 면접 안내",
          "href": "https://admission.yonsei.ac.kr/seoul/admission/html/rolling/noticeView.asp?BBS_NO=3523"
        }
      ],
      "tracks": [
        {
          "name": "교과 추천형 / 학종 활동우수형",
          "interview": "추천형 없음 / 활동우수형 인문·통합 11.21(토), 자연 11.22(일)",
          "minimum": "국·수·탐 중 인문 2개 합 4(국 또는 수 포함), 자연 일반 2개 합 5(수 포함), 의예·치의예·약학 2개 각각 1등급(국 또는 수 포함). 통합은 인문 또는 자연 일반 기준 충족. 공통 영어 3·한국사 4 이내. 탐구는 개별 과목을 반영하며 자연계 지정 응시영역은 요강 참조."
        },
        {
          "name": "학종 국제형",
          "interview": "11.29(일)",
          "minimum": "국내고: 국·수·탐 중 2개 합 5(국 또는 수 포함), 영어 2·한국사 4 이내. 해외고·검정고시: 없음."
        },
        {
          "name": "학종 국제인재·기회균형",
          "interview": "11.1(일)",
          "minimum": "없음"
        },
        {
          "name": "학종 특수교육대상자",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "korea",
      "name": "고려대 서울",
      "apply": "9.7(월) 10:00~9.9(수) 17:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://oku.korea.ac.kr/attach/202605/1780023076409_0.pdf"
        },
        {
          "label": "입학처 통합일정",
          "href": "https://oku.korea.ac.kr/oku/cms/FR_CON/index.do?MENU_ID=1060"
        }
      ],
      "tracks": [
        {
          "name": "교과 학교추천",
          "interview": "없음",
          "minimum": "국·수·영·탐(1) 중 3개 합 7, 의과대학 4개 합 5. 한국사 4 이내."
        },
        {
          "name": "학종 학업우수",
          "interview": "없음",
          "minimum": "국·수·영·탐(1) 4개 합 8, 의과대학 4개 합 5. 한국사 4 이내."
        },
        {
          "name": "학종 계열적합",
          "interview": "인문 11.7(토), 자연(의학 포함) 11.8(일)",
          "minimum": "없음"
        },
        {
          "name": "학종 고른기회·다문화·재직자",
          "interview": "10.31(토)",
          "minimum": "없음"
        },
        {
          "name": "학종 사이버국방",
          "interview": "10.31(토) 대학 면접, 11.4(수)~11.5(목) 군 면접·신체검사",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "sogang",
      "name": "서강대",
      "apply": "9.8(화) 10:00~9.11(금) 18:00",
      "sources": [
        {
          "label": "입학처 모집요강",
          "href": "https://admission.sogang.ac.kr/enter/html/rolling/noticeView.asp?idx=29002"
        },
        {
          "label": "대입정보포털",
          "href": "https://www.adiga.kr/ucp/uvt/uni/univDetailSelection.do?menuId=PCUVTINF2000&searchSyr=2027&unvCd=0000120"
        }
      ],
      "tracks": [
        {
          "name": "교과 지역균형",
          "interview": "없음",
          "minimum": "국·수·영·탐(1) 중 3개 영역 각각 3등급 이내, 한국사 4 이내."
        },
        {
          "name": "학종 일반Ⅰ·일반Ⅱ·기회균형·서강가치",
          "interview": "없음",
          "minimum": "없음"
        },
        {
          "name": "학종 특성화고교졸업자",
          "interview": "11.28(토)",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "skku",
      "name": "성균관대",
      "apply": "9.8(화) 10:00~9.11(금) 18:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://admission.skku.edu/upload/guide/20260618114704Y7XYLF.pdf#page=10"
        }
      ],
      "tracks": [
        {
          "name": "교과 추천인재",
          "interview": "없음",
          "minimum": "국·수·영·탐 중 3개 합 7. 자유전공, 글로벌리더·경제·경영, 전자전기정보공학, 컴퓨터공학, 반도체융합공학, 에너지, 글로벌바이오메디컬공학, 바이오신약·규제과학은 3개 합 6. 탐구는 두 과목 평균이 기본이며 한국사와 탐구 두 과목 필수 응시. 과탐 반영·제2외국어/한문 대체 예외는 요강 참조."
        },
        {
          "name": "학종 융합인재",
          "interview": "없음",
          "minimum": "국·수·영·탐 중 3개 합 6. 탐구는 두 과목 평균이 기본이며 한국사와 탐구 두 과목 필수 응시. 과탐 반영·제2외국어/한문 대체 예외는 요강 참조."
        },
        {
          "name": "학종 과학인재",
          "interview": "11.1(일)",
          "minimum": "없음"
        },
        {
          "name": "학종 성균인재·성균인재(지역인재)",
          "interview": "스포츠과학 10.25(일), 사범대·연기예술(연출) 11.8(일), 자유전공·글로벌AI융합·의예(지역인재 포함) 12.6(일)",
          "minimum": "없음"
        },
        {
          "name": "학종 탐구인재·기회균형·특성화고졸재직자",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "hanyang",
      "name": "한양대 서울",
      "apply": "9.8(화) 10:00~9.11(금) 18:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://go.hanyang.ac.kr/web/mojib/mojib.do?m_type=SUSI&m_year=2027"
        }
      ],
      "tracks": [
        {
          "name": "교과 추천형 / 학종 추천형",
          "interview": "없음",
          "minimum": "국·수·영·탐(상위 1과목) 중 3개 합 7. 학종 추천형 의예 3개 합 4(탐구 2과목 평균). 국·수·영·탐 2과목·한국사 필수 응시."
        },
        {
          "name": "학종 면접형",
          "interview": "공과대·한양인터칼리지(자연) 11.22(일), 의과대 12.5(토), 사범대 12.6(일)",
          "minimum": "없음"
        },
        {
          "name": "학종 서류형·고른기회·사회통합·특성화고졸재직자",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "cau",
      "name": "중앙대",
      "apply": "9.8(화) 10:00~9.11(금) 18:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://admission.cau.ac.kr/file/pdfDown.pdf?ofn=cau.pdf&sfn=20260805051607003_0c37226bf7e64ad79adafec6f6fdc72c.pdf"
        }
      ],
      "tracks": [
        {
          "name": "교과 지역균형",
          "interview": "없음",
          "minimum": "서울: 국·수·영·탐(상위 1과목) 중 3개 합 7, 약학 4개 합 5. 한국사 4 이내. 다빈치캠퍼스: 없음. 영어 2등급은 1등급으로 산정."
        },
        {
          "name": "학종 탐구형인재",
          "interview": "12.5(토)~12.6(일), 모집단위별 요강 확인. 의학부 12.5, 약학부·간호 12.6.",
          "minimum": "없음"
        },
        {
          "name": "학종 융합형인재",
          "interview": "의학부 12.6(일), 그 외 없음",
          "minimum": "없음"
        },
        {
          "name": "학종 성장형인재",
          "interview": "12.5(토)",
          "minimum": "인문·자연·간호 3개 합 6, 약학·의학 4개 합 5. 한국사 4 이내. 탐구는 의학만 2과목 평균(소수 유지), 그 외 상위 1과목. 영어 2등급은 1등급으로 산정."
        },
        {
          "name": "학종 기회균형(어울림·농어촌·기초생활/차상위·장애인·특성화고졸재직자)",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "khu",
      "name": "경희대",
      "apply": "9.8(화) 10:00~9.11(금) 18:00",
      "sources": [
        {
          "label": "공식 모집요강 공지",
          "href": "https://iphak.khu.ac.kr/detail.do?board_seq=17324&menuurl=wvOt10B5et6zMa%2FM59G%2BxQ%3D%3D&pageNo=1"
        }
      ],
      "tracks": [
        {
          "name": "교과 지역균형",
          "interview": "없음",
          "minimum": "국·수·영·탐(2과목 평균, 소수 유지) 중 인문·자연 및 자율·자유전공 2개 합 5, 의예·한의예·치의예·약학 3개 합 4. 한국사 5 이내. 예체능은 1개 3등급 이내(한국사 응시 필수, 등급 미적용)."
        },
        {
          "name": "교과 기회균형Ⅰ(특성화고 등을 졸업한 재직자)",
          "interview": "10.31(토)",
          "minimum": "없음"
        },
        {
          "name": "학종 네오르네상스",
          "interview": "12.5(토)~12.6(일). 서울 인문·자율전공 12.5, 서울 자연·의약 12.6, 국제는 요강 p.40 모집단위별 확인.",
          "minimum": "의예·한의예·치의예·약학만 국·수·영·탐(2과목 평균) 중 3개 합 4 및 한국사 5 이내. 그 외 없음."
        },
        {
          "name": "학종 기회균형Ⅰ·Ⅱ",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "hufs",
      "name": "한국외대",
      "apply": "9.8(화) 10:00~9.11(금) 17:00",
      "sources": [
        {
          "label": "공식 모집요강 공지",
          "href": "https://adms.hufs.ac.kr/cms/FrBbsCon/BoardView.do?MENU_ID=380&CONTENTS_NO=1&SITE_NO=2&BOARD_SEQ=4&BBS_SEQ=21193"
        }
      ],
      "tracks": [
        {
          "name": "교과 학교장추천",
          "interview": "없음",
          "minimum": "국·수·영·탐(사/과 1과목) 중 서울 2개 합 4, 글로벌 2개 합 6. 한국사 등급 미반영. 제2외국어·한문 탐구 대체 불가."
        },
        {
          "name": "학종 면접형",
          "interview": "서울 모집단위 11.21(토), 글로벌 모집단위 11.22(일). 고사장은 모두 서울캠퍼스.",
          "minimum": "없음"
        },
        {
          "name": "학종 서류형·SW인재·기회균형",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "uos",
      "name": "서울시립대",
      "apply": "9.7(월) 10:00~9.10(목) 18:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://file.uos.ac.kr/upload/admission/2027%ED%95%99%EB%85%84%EB%8F%84%20%EC%88%98%EC%8B%9C%EB%AA%A8%EC%A7%91%20%EC%8B%A0%EC%9E%85%EC%83%9D%20%EB%AA%A8%EC%A7%91%EC%9A%94%EA%B0%95_260831.pdf"
        }
      ],
      "tracks": [
        {
          "name": "교과 고교추천",
          "interview": "없음",
          "minimum": "국·수·영·탐(사/과 상위 1과목) 중 3개 합 8, 한국사 4 이내."
        },
        {
          "name": "학종Ⅰ(면접형)·기회균형Ⅰ·사회공헌·통합",
          "interview": "인문·예체능(학종Ⅰ) 11.28(토), 자연 11.29(일)",
          "minimum": "없음"
        },
        {
          "name": "학종Ⅱ(서류형)",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "konkuk",
      "name": "건국대 서울",
      "apply": "9.8(화) 10:00~9.11(금) 17:00",
      "sources": [
        {
          "label": "대입정보포털(대학 제공)",
          "href": "https://www.adiga.kr/ucp/uvt/uni/univDetailSelection.do?menuId=PCUVTINF2000&searchSyr=2027&unvCd=0000052"
        },
        {
          "label": "입학처 수시 공지",
          "href": "https://oldenter.konkuk.ac.kr/submenu.do?menuurl=Qz8tS528RQQrNKvw%2FhODmw%3D%3D"
        }
      ],
      "tracks": [
        {
          "name": "교과 KU지역균형",
          "interview": "없음",
          "minimum": "없음"
        },
        {
          "name": "학종 KU자기추천",
          "interview": "12.5(토) 이과·공과·부동산·사범 및 사회과학·융합생명과학 일부 / 12.6(일) 문과·건축·경영·수의·상허교양 및 사회과학·융합생명과학 나머지",
          "minimum": "없음"
        },
        {
          "name": "학종 특수교육대상자",
          "interview": "12.5(토)",
          "minimum": "없음"
        },
        {
          "name": "학종 기회균형·특성화고교졸업자·특성화고졸재직자",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "dongguk",
      "name": "동국대 서울",
      "apply": "9.9(수) 10:00~9.11(금) 17:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://ipsi.dongguk.edu/upload/file/202605291309499DW33F.PDF#page=8"
        }
      ],
      "tracks": [
        {
          "name": "교과 학교장추천인재",
          "interview": "없음",
          "minimum": "없음"
        },
        {
          "name": "학종 Do Dream·기회균형통합·특수교육대상자",
          "interview": "12.11(금)~12.13(일), 모집단위별 요강 확인",
          "minimum": "없음"
        },
        {
          "name": "학종 불교추천인재",
          "interview": "12.13(일)",
          "minimum": "없음"
        },
        {
          "name": "학종 특성화고졸재직자",
          "interview": "면접형 12.12(토)~12.13(일) / 서류형 없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "postech",
      "name": "POSTECH",
      "apply": "9.7(월)~9.9(수) 18:00",
      "sources": [
        {
          "label": "공식 모집요강",
          "href": "https://adm-u.postech.ac.kr/wp-content/uploads/2025/05/2027%ED%95%99%EB%85%84%EB%8F%84_POSTECH_%EB%AA%A8%EC%A7%91%EC%9A%94%EA%B0%95_web.pdf"
        },
        {
          "label": "최종 면접 안내",
          "href": "https://adm-u.postech.ac.kr/admission-helper/notices/?pi=17139"
        }
      ],
      "tracks": [
        {
          "name": "학생부교과",
          "interview": "해당 전형 없음",
          "minimum": "해당 없음"
        },
        {
          "name": "학종 일반Ⅰ",
          "interview": "11.28(토)",
          "minimum": "없음"
        },
        {
          "name": "학종 일반Ⅱ",
          "interview": "11.29(일)",
          "minimum": "수학(미적분·기하)과 국어·영어·과탐(2과목 평균) 중 1개 영역의 등급 합 4 이내."
        },
        {
          "name": "학종 반도체공학인재",
          "interview": "11.29(일)",
          "minimum": "없음"
        },
        {
          "name": "학종 기회균형(지역인재·통합·저소득층)",
          "interview": "없음",
          "minimum": "없음"
        }
      ]
    },
    {
      "id": "kaist",
      "name": "KAIST",
      "apply": "9.1(화)~9.9(수) 18:00",
      "sources": [
        {
          "label": "공식 모집요강 공지",
          "href": "https://admission.kaist.ac.kr/undergraduate/notice/sub02#2222"
        }
      ],
      "tracks": [
        {
          "name": "자체 수시 조기전형: 창의도전·학교장추천",
          "interview": "없음",
          "minimum": "없음"
        },
        {
          "name": "자체 수시 일반전형 기간: 일반·고른기회·반도체시스템인재",
          "interview": "11.26(목)",
          "minimum": "없음"
        }
      ]
    }
  ]
};
