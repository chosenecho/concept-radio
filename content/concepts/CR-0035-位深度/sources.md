# 位深度 · 查证记录

- [麻省理工学院 21M.380 第六讲第 2 页](https://ocw.mit.edu/courses/21m-380-music-and-technology-recording-techniques-and-audio-production-fall-2016/MIT21M_380F16_ses06_note.pdf#page=2) 核对采样率、位深度和三位量化等级。
- [罗格斯大学 S. Orfanidis，Introduction to Signal Processing 第 2.1 节](https://eceweb1.rutgers.edu/~orfanidi/intro2sp/2e/orfanidis-isp2e-1up.pdf#page=86) 均匀量化时，B 位可对应 2 的 B 次方个等级，步长为总范围除以等级数。
- [Adobe，Audio Bitrate](https://www.adobe.com/uk/creativecloud/audio/discover/audio-bitrate.html) 核对每样本位数、采样率和未压缩音频比特率的关系。
- 自拟算例。定长整数编码，所有码字均使用。总量程 R 等分并取各区间中点，两位和三位分别有 4、8 级，区间宽度 R/4、R/8。单声道有效载荷比特率 = 样本/秒 × 比特/样本，不含补齐位或文件头。
