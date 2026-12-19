# 量化 · 查证记录

- [罗格斯大学 S. Orfanidis，Introduction to Signal Processing 第 2.1 节](https://eceweb1.rutgers.edu/~orfanidi/intro2sp/2e/orfanidis-isp2e-1up.pdf#page=86) 核对有限等级、舍入到最近等级及量化误差。
- [Steven W. Smith，The Scientist and Engineer’s Guide to Digital Signal Processing 第三章](https://www.analog.com/media/en/technical-documentation/dsp-book/dsp_book_Ch3.pdf#page=2) 核对最近等级量化的误差界为半个等级间距。
- 自拟算例。均匀量化、输入夹在相邻等级之间、无过载。2.3 mV 与 2、3 mV 的距离分别为 0.3、0.7 mV。按记录值减原值计算，误差为 −0.3 mV。中点取任一侧，绝对误差均为 0.5 mV。
