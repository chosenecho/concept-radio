# 脉冲编码调制（PCM） · 查证记录

- [美国国会图书馆，PCM, Pulse Code Modulated Audio](https://loc.gov/preservation/digital/formats/fdd/fdd000016.shtml) 核对脉冲编码调制的采样、量化、编码过程及线性形式未压缩。
- [卡内基梅隆大学 Introduction to Computer Music 第 13 周第 2 页](https://www.cs.cmu.edu/~music/icm-online/readings/icm-week-13.pdf#page=2) 线性编码把每个样本按等距标度表示为数字。
- [美国国会图书馆，WAVE Audio File Format](https://www.loc.gov/preservation/digital/formats/fdd/fdd000001.shtml?loclr=blogsig) 容器可封装线性脉冲编码调制数据及其他信息，容器和编码分属不同层次。
- [罗格斯大学 Introduction to Signal Processing 第 2.1 节](https://eceweb1.rutgers.edu/~orfanidi/intro2sp/2e/orfanidis-isp2e-1up.pdf#page=86) 核对均匀量化的等级数和间隔。
- 自拟算例。单声道、两位无符号自然二进制，从低到高约定第 1 至 4 级为 00、01、10、11。第 1、3、2 级写成 00 10 01，共 3 × 2 = 6 位。只计样本有效位，不声称这是特定文件的合法存储布局。解码恢复量化等级。
