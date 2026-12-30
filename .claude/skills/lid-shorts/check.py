#!/usr/bin/env python3
"""뚜껑 공식 대본 검사기. 쓰는 법: python3 check.py 대본.json"""
import json, re, sys

CELLS = ["사건", "안심", "뚜껑", "반론", "쌓기", "시험", "진짜", "불 켜기"]


def check(d):
    bad = []
    title, cells = d["title"], d["cells"]
    if not 20 <= len(title) <= 34:
        bad.append(f"제목 {len(title)}자 (20~34자)")
    if "?" in title:
        bad.append("제목에 물음표")
    if [c["cell"] for c in cells] != CELLS:
        bad.append("여덟 칸의 이름이나 순서가 다름")
        return bad, 0
    text = " ".join(c["ko"] for c in cells)
    n = len(re.sub(r"\s", "", text))
    if not 230 <= n <= 330:
        bad.append(f"내레이션 {n}자 (공백 빼고 230~330자)")
    if "그런데" not in cells[2]["ko"]:
        bad.append("3칸에 '그런데'가 없음")
    if "고요?" not in cells[3]["ko"]:
        bad.append("4칸에 대신 묻는 반론('~고요?')이 없음")
    if not cells[7]["ko"].strip().endswith("?"):
        bad.append("8칸이 질문으로 끝나지 않음")
    for c in cells:
        for k in ("en", "scene"):
            if not c.get(k, "").strip():
                bad.append(f"{c['cell']} 칸에 {k}가 비었음")
        for num in re.findall(r"\d[\d,.]*\d|\d", c["ko"]):
            if not any(num in s["fact"] and s.get("url") for s in d.get("sources", [])):
                bad.append(f"{c['cell']} 칸 숫자 {num}의 출처가 없음")
    return bad, n


def advise(d):
    """막지는 않고 권하는 것"""
    tip = []
    if not d.get("compare"):
        tip.append("큰 숫자를 아는 물건에 빗댄 것이 없음 (compare)")
    if not d.get("wrong"):
        tip.append("화면에서 무너뜨릴 틀린 답이 없음 (wrong)")
    for c in d["cells"]:
        if c["cell"] in ("쌓기", "시험") and c.get("scene", "").count(",") + c.get("scene", "").count("→") < 1:
            tip.append(f"{c['cell']} 칸 장면이 한 단계뿐임 (컷 안에서 두세 번 변하게)")
    return tip


if __name__ == "__main__":
    d = json.load(open(sys.argv[1], encoding="utf-8"))
    bad, n = check(d)
    print("\n".join("고칠 것: " + b for b in bad) or f"통과 (내레이션 {n}자, 대략 {n/5.8:.0f}초)")
    for t in advise(d):
        print("권함: " + t)
    sys.exit(bool(bad))
