"""DS Fighters — as fichas das trilhas originais e o renderizador.

Uso: python3 fichas.py [id ...]   (sem id: gera todas)
Saida: <pasta>/<id>.wav (o empacotador converte pra mp3)
"""
import sys

import numpy as np

from sintese import SR, rms_db, lp, hp, rms_active
from compositor import (Song, render_rhythm_gtr, render_bass, render_lead, render_pluck, render_pad,
                        render_riser, sidechain, master, SCALES)
from sintese import make_ir, reverb


def R(s):
    return s.split()


def S(name, bars, **kw):
    d = {'name': name, 'bars': bars}
    d.update(kw)
    return d


FICHAS = [
    # ------------------------------------------------------------ rock variado (lutas)
    dict(id='curto-circuito', titulo='Curto-Circuito', estilo='punk rock', lista=['tracks'],
         seed=11, bpm=176, key=52, scale='major', gtr_lo=40, amp='hi', gain=24, lead_kind='gtr', lead_gain=40,
         progs={'v': [(0, 4), (4, 4), (5, 4), (3, 4)], 'c': [(3, 4), (0, 4), (4, 4), (5, 4)], 'b': [(5, 4), (3, 4), (0, 4), (4, 4)]},
         mel={'A': (101, 64, 79, 4, 1), 'B': (102, 67, 83, 0, 6)},
         sections=[S('intro', 8, p='v', drums='punk2', gtr='punk', bass='root8', energy=3),
                   S('verso', 16, p='v', drums='punk', gtr='mute8', bass='root8', lead='A'),
                   S('refrao', 16, p='c', drums='punk2', gtr='punk', bass='root8', lead='B', energy=3),
                   S('verso', 16, p='v', drums='punk', gtr='mute8', bass='root8', lead='A'),
                   S('refrao', 16, p='c', drums='punk2', gtr='punk', bass='root8', lead='B', energy=3),
                   S('ponte', 8, p='b', drums='half', gtr='half', bass='half'),
                   S('solo', 16, p='v', drums='punk', gtr='punk', bass='root8', lead='solo', energy=3),
                   S('refrao', 16, p='c', drums='punk2', gtr='punk', bass='root8', lead='B', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='ferro-quente', titulo='Ferro Quente', estilo='hard rock', lista=['tracks'],
         seed=23, bpm=128, key=45, scale='minor', gtr_lo=40, amp='hi', gain=18, lead_kind='gtr', swing=0.08,
         progs={'v': [(0, 8), (6, 4), (3, 4)], 'c': [(5, 4), (6, 4), (0, 8)], 's': [(0, 16)]},
         riffs={'r1': [R('C . . R R . n3 . n5 . n3 . R . n10 .'), R('C . . R R . n3 . n5 . n7 . n5 . n3 .')]},
         mel={'A': (201, 60, 76, 2, 7), 'B': (202, 64, 79, 3, 0)},
         sections=[S('intro', 4, p='s', drums='none', gtr='r1', fill=False, energy=1),
                   S('intro2', 4, p='s', drums='rock', gtr='r1', bass='gtr'),
                   S('verso', 8, p='v', drums='rock', gtr='r1', bass='gtr', lead='A'),
                   S('refrao', 8, p='c', drums='rock2', gtr='eighths', bass='root8', lead='B', energy=3),
                   S('verso', 8, p='v', drums='rock', gtr='r1', bass='gtr', lead='A'),
                   S('refrao', 8, p='c', drums='rock2', gtr='eighths', bass='root8', lead='B', energy=3),
                   S('solo', 16, p='s', drums='rock', gtr='r1', bass='gtr', lead='solo'),
                   S('refrao', 16, p='c', drums='rock2', gtr='eighths', bass='root8', lead='B', energy=3),
                   S('fim', 2, p='s', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='thrash-de-garagem', titulo='Thrash de Garagem', estilo='thrash metal', lista=['tracks'],
         seed=37, bpm=168, key=52, scale='phryg', gtr_lo=40, amp='hi', gain=40, lead_kind='gtr', drum_room=0.5,
         progs={'v': [(0, 12), (1, 4)], 'c': [(5, 4), (6, 4), (0, 8)], 'b': [(0, 4), (1, 4), (2, 4), (1, 4)]},
         riffs={'thr': [R('R . R R R . R R c . R R n1 . n3 .'), R('R . R R R . R R c . R R n3 . n1 .')]},
         mel={'A': (301, 59, 74, 7, 4), 'B': (302, 62, 79, 4, 3)},
         sections=[S('intro', 8, p='v', drums='none', gtr='thr', fill=True, energy=1),
                   S('verso', 16, p='v', drums='thrash', gtr='thr', bass='gtr'),
                   S('pre', 8, p='b', drums='gallop', gtr='gallop', bass='gtr'),
                   S('refrao', 16, p='c', drums='metal', gtr='sustain', bass='root8', lead='B', energy=3),
                   S('verso', 16, p='v', drums='thrash', gtr='thr', bass='gtr', lead='A'),
                   S('refrao', 16, p='c', drums='metal', gtr='sustain', bass='root8', lead='B', energy=3),
                   S('solo', 16, p='v', drums='thrash', gtr='thr', bass='gtr', lead='solo'),
                   S('ponte', 8, p='b', drums='gallop', gtr='gallop', bass='gtr', energy=3),
                   S('refrao', 16, p='c', drums='metal', gtr='sustain', bass='root8', lead='B', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='groove-pesado', titulo='Groove Pesado', estilo='groove/nu metal', lista=['tracks'],
         seed=41, bpm=100, key=50, scale='minor', gtr_lo=38, amp='hi', gain=36, lead_kind='gtr',
         progs={'v': [(0, 16)], 'c': [(5, 4), (2, 4), (6, 4), (0, 4)], 'b': [(3, 8), (4, 8)]},
         riffs={'nu': [R('C . . R . . R . c . R R . . m1 .'), R('C . . R . . R . c . R R m3 . m1 R')]},
         mel={'A': (401, 57, 72, 2, 5), 'B': (402, 62, 77, 3, 6)},
         sections=[S('intro', 4, p='v', drums='kickonly', gtr='nu', bass='gtr', energy=1),
                   S('verso', 8, p='v', drums='halfheavy', gtr='nu', bass='gtr', lead='A'),
                   S('refrao', 8, p='c', drums='rock2', gtr='sustain', bass='half', lead='B', pad=True, energy=3),
                   S('verso', 8, p='v', drums='halfheavy', gtr='nu', bass='gtr', lead='A'),
                   S('refrao', 8, p='c', drums='rock2', gtr='sustain', bass='half', lead='B', pad=True, energy=3),
                   S('ponte', 8, p='b', drums='half', gtr='mute16', bass='root16', pad=True),
                   S('solo', 8, p='v', drums='halfheavy', gtr='nu', bass='gtr', lead='solo'),
                   S('refrao', 8, p='c', drums='rock2', gtr='sustain', bass='half', lead='B', pad=True, energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='onda-de-choque', titulo='Onda de Choque', estilo='surf rock', lista=['tracks'],
         seed=53, bpm=164, key=57, scale='harm', gtr_lo=45, amp='crunch', gain=12, clean_rhythm=True, lead_kind='trem',
         drum_room=0.9, human=0.005,
         progs={'v': [(0, 8), (3, 8), (4, 8), (0, 8)], 'c': [(5, 4), (4, 4), (0, 8)], 'b': [(3, 8), (0, 8)]},
         mel={'A': (501, 64, 81, 6, 2), 'B': (502, 69, 84, 3, 0)},
         sections=[S('intro', 8, p='v', drums='tom', gtr=None, bass='walk', energy=1),
                   S('verso', 16, p='v', drums='surf', gtr='offbeat', bass='walk', lead='A'),
                   S('refrao', 16, p='c', drums='surf', gtr='eighths', bass='root8', lead='B', energy=3),
                   S('ponte', 8, p='b', drums='tom', gtr='offbeat', bass='walk'),
                   S('verso', 16, p='v', drums='surf', gtr='offbeat', bass='walk', lead='A'),
                   S('refrao', 16, p='c', drums='surf', gtr='eighths', bass='root8', lead='B', energy=3),
                   S('solo', 16, p='v', drums='surf', gtr='offbeat', bass='walk', lead='solo'),
                   S('refrao', 16, p='c', drums='surf', gtr='eighths', bass='root8', lead='B', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='telhado-as-3h', titulo='Telhado às 3h', estilo='indie rock', lista=['tracks'],
         seed=61, bpm=140, key=50, scale='major', gtr_lo=45, amp='crunch', gain=14, lead_kind='gtr', lead_gain=22,
         progs={'v': [(0, 4), (2, 4), (5, 4), (3, 4)], 'c': [(3, 4), (4, 4), (5, 4), (0, 4)], 'b': [(5, 8), (3, 8)]},
         mel={'A': (601, 62, 76, 1, 2), 'B': (602, 66, 81, 6, 0)},
         sections=[S('intro', 8, p='v', drums='hats', clean='broken', bass=None, energy=1),
                   S('verso', 16, p='v', drums='rock', clean='broken', bass='root8', lead='A'),
                   S('refrao', 16, p='c', drums='rock2', gtr='eighths', clean='broken', bass='root8', lead='B', energy=3),
                   S('verso', 16, p='v', drums='rock', clean='broken', gtr='offbeat', bass='root8', lead='A'),
                   S('refrao', 16, p='c', drums='rock2', gtr='eighths', clean='broken', bass='root8', lead='B', energy=3),
                   S('ponte', 8, p='b', drums='half', clean='broken', bass='whole', pad=True),
                   S('solo', 8, p='c', drums='rock2', gtr='eighths', bass='root8', lead='solo', energy=3),
                   S('refrao', 16, p='c', drums='rock2', gtr='eighths', clean='broken', bass='root8', lead='B', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='pixel-riot', titulo='Pixel Riot', estilo='chiptune rock', lista=['tracks'],
         seed=71, bpm=150, key=48, scale='minor', gtr_lo=43, amp='hi', gain=28, lead_kind='square', kit='chip', bass_kind='chip',
         progs={'v': [(0, 4), (5, 4), (6, 4), (0, 4)], 'c': [(5, 4), (6, 4), (4, 4), (0, 4)], 'b': [(3, 8), (6, 8)]},
         mel={'A': (701, 67, 84, 7, 4), 'B': (702, 72, 88, 0, 1)},
         sections=[S('intro', 8, p='v', drums='hats', arp='up16', bass='octave', energy=1),
                   S('verso', 16, p='v', drums='chip', gtr='mute8', arp='up16', bass='octave', lead='A'),
                   S('refrao', 16, p='c', drums='rock2', gtr='eighths', arp='up16', bass='octave', lead='B', energy=3),
                   S('verso', 16, p='v', drums='chip', gtr='mute8', arp='up16', bass='octave', lead='A'),
                   S('refrao', 16, p='c', drums='rock2', gtr='eighths', arp='up16', bass='octave', lead='B', energy=3),
                   S('ponte', 8, p='b', drums='half', arp='updown8', bass='whole'),
                   S('solo', 16, p='v', drums='chip', gtr='eighths', arp='up16', bass='octave', lead='solo', energy=3),
                   S('refrao', 16, p='c', drums='rock2', gtr='eighths', arp='up16', bass='octave', lead='B', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='garagem-eletrica', titulo='Garagem Elétrica', estilo='stoner / fuzz rock', lista=['tracks'],
         seed=83, bpm=112, key=52, scale='minor', gtr_lo=40, amp='fuzz', gain=12, lead_kind='gtr', swing=0.1,
         progs={'v': [(0, 16)], 'c': [(2, 4), (3, 4), (0, 8)], 's': [(0, 16)]},
         riffs={'fz': [R('n0 . n0 n3 . n5 . n6 n5 . n3 . n0 . . .'), R('n0 . n0 n3 . n5 . n7 n5 . n3 . n10 . n12 .')]},
         mel={'A': (801, 59, 74, 3, 2), 'B': (802, 64, 79, 0, 6)},
         sections=[S('intro', 4, p='v', drums='none', gtr='fz', fill=True, energy=1),
                   S('verso', 8, p='v', drums='rock', gtr='fz', bass='gtr'),
                   S('verso', 8, p='v', drums='rock', gtr='fz', bass='gtr', lead='A'),
                   S('refrao', 8, p='c', drums='rock2', gtr='half', bass='half', lead='B', energy=3),
                   S('verso', 8, p='v', drums='rock', gtr='fz', bass='gtr', lead='A'),
                   S('refrao', 8, p='c', drums='rock2', gtr='half', bass='half', lead='B', energy=3),
                   S('solo', 16, p='s', drums='rock', gtr='fz', bass='gtr', lead='solo'),
                   S('refrao', 8, p='c', drums='rock2', gtr='half', bass='half', lead='B', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='pancadaria', titulo='Pancadaria', estilo='pop punk / skate punk', lista=['tracks'],
         seed=97, bpm=188, key=55, scale='major', gtr_lo=43, amp='hi', gain=22, lead_kind='gtr', lead_gain=38, harmony=True,
         progs={'v': [(0, 4), (3, 4), (5, 4), (4, 4)], 'c': [(0, 4), (4, 4), (5, 4), (3, 4)], 'b': [(5, 4), (4, 4), (3, 8)]},
         mel={'A': (901, 62, 77, 4, 7), 'B': (902, 67, 81, 1, 0)},
         sections=[S('intro', 8, p='c', drums='punk2', gtr='punk', bass='root8', lead='B', energy=3),
                   S('verso', 16, p='v', drums='punk', gtr='mute8', bass='root8', lead='A'),
                   S('refrao', 16, p='c', drums='punk2', gtr='punk', bass='root8', lead='B', energy=3),
                   S('verso', 16, p='v', drums='punk', gtr='mute8', bass='root8', lead='A'),
                   S('refrao', 16, p='c', drums='punk2', gtr='punk', bass='root8', lead='B', energy=3),
                   S('ponte', 8, p='b', drums='half', gtr='half', bass='half'),
                   S('solo', 16, p='v', drums='punk', gtr='punk', bass='root8', lead='solo', energy=3),
                   S('refrao', 16, p='c', drums='punk2', gtr='punk', bass='root8', lead='B', energy=3),
                   S('fim', 2, p='c', drums='none', gtr='sustain', bass='whole', fill=False)]),

    # ------------------------------------------------------------ indie eletronico (estilo festa sombria)
    dict(id='neon-na-pista', titulo='Neon na Pista', estilo='dance-punk / indie eletrônico', lista=['tracks'],
         seed=103, bpm=124, key=53, scale='minor', gtr_lo=41, amp='crunch', gain=16, lead_kind='saw', kit='electro',
         bass_kind='synth', pump=0.55, human=0.0, snare_wet=0.15,
         progs={'v': [(0, 8), (5, 8), (2, 8), (6, 8)], 'c': [(5, 4), (6, 4), (0, 8)]},
         mel={'A': (1101, 65, 77, 4, 2), 'B': (1102, 68, 82, 7, 1)},
         sections=[S('intro', 8, p='v', drums='kickonly', arp='up16', bass='rolling', energy=1),
                   S('verso', 16, p='v', drums='four', gtr='offbeat', bass='rolling', arp='up16', lead='A'),
                   S('sobe', 8, p='c', drums='four2', bass='offbeat', arp='up16', pad=True, riser=True),
                   S('drop', 16, p='c', drums='four', gtr='eighths', bass='rolling', arp='up16', lead='B', energy=3, impact=True),
                   S('quebra', 8, p='v', drums='none', pad=True, arp='updown8', fill=False, energy=1),
                   S('verso', 16, p='v', drums='four', gtr='offbeat', bass='rolling', arp='up16', lead='A', riser=True),
                   S('drop', 16, p='c', drums='four', gtr='eighths', bass='rolling', arp='up16', lead='B', energy=3, impact=True),
                   S('fim', 4, p='v', drums='kickonly', arp='up16', bass='whole', fill=False, energy=1)]),

    dict(id='festa-proibida', titulo='Festa Proibida', estilo='darksynth / electro house', lista=['tracks'],
         seed=113, bpm=118, key=49, scale='minor', lead_kind='pulse', kit='electro', bass_kind='reese', pump=0.65,
         human=0.0, snare_wet=0.2,
         progs={'v': [(0, 8), (5, 8), (3, 8), (6, 8)], 'c': [(0, 4), (5, 4), (3, 4), (4, 4)]},
         mel={'A': (1201, 61, 76, 6, 3), 'B': (1202, 64, 80, 2, 7)},
         sections=[S('intro', 8, p='v', drums='hats', pad=True, arp='updown8', energy=1),
                   S('verso', 16, p='v', drums='four', bass='offbeat', arp='up16', pad=True, lead='A'),
                   S('sobe', 8, p='v', drums='four2', bass='offbeat', arp='up16', riser=True),
                   S('drop', 16, p='c', drums='four', bass='rolling', arp='up16', pad=True, lead='B', energy=3, impact=True),
                   S('quebra', 8, p='v', drums='none', pad=True, arp='updown8', fill=False, energy=1, riser=True),
                   S('drop', 16, p='c', drums='four', bass='rolling', arp='up16', pad=True, lead='B', energy=3, impact=True),
                   S('verso', 8, p='v', drums='four', bass='offbeat', arp='up16', lead='A'),
                   S('fim', 4, p='v', drums='kickonly', pad=True, bass='whole', fill=False, energy=1)]),

    dict(id='retrovisor', titulo='Retrovisor', estilo='synthwave com guitarra', lista=['tracks'],
         seed=127, bpm=110, key=57, scale='minor', lead_kind='saw', kit='wave', bass_kind='synth', pump=0.35,
         human=0.0, snare_wet=0.55, snare_verb=1.8, gtr_lo=45, amp='hi', gain=26,
         progs={'v': [(0, 8), (5, 8), (6, 8), (4, 8)], 'c': [(5, 4), (6, 4), (0, 8)]},
         mel={'A': (1301, 64, 79, 3, 1), 'B': (1302, 69, 84, 0, 6)},
         sections=[S('intro', 8, p='v', drums='hats', pad=True, arp='up16', energy=1),
                   S('verso', 16, p='v', drums='wave', bass='octave', arp='up16', pad=True, lead='A'),
                   S('refrao', 16, p='c', drums='wave', bass='octave', arp='up16', pad=True, gtr='sustain', lead='B', energy=3),
                   S('verso', 16, p='v', drums='wave', bass='octave', arp='up16', lead='A'),
                   S('refrao', 16, p='c', drums='wave', bass='octave', arp='up16', pad=True, gtr='sustain', lead='B', energy=3),
                   S('solo', 16, p='v', drums='wave', bass='octave', pad=True, gtr='sustain', lead='solo', solo_kind='gtr', energy=3),
                   S('fim', 4, p='v', drums='none', pad=True, arp='up16', fill=False, energy=1)]),

    # ------------------------------------------------------------ chefe
    dict(id='chefao-do-kernel', titulo='Chefão do Kernel', estilo='metal épico', lista=['boss'],
         seed=131, bpm=150, key=50, scale='harm', gtr_lo=38, amp='hi', gain=40, lead_kind='gtr', harmony=True, drum_room=0.6,
         progs={'v': [(0, 8), (5, 4), (4, 4)], 'c': [(0, 4), (5, 4), (3, 4), (4, 4)], 'b': [(5, 4), (6, 4), (4, 8)]},
         mel={'A': (1401, 62, 77, 6, 4), 'B': (1402, 65, 81, 3, 0)},
         sections=[S('intro', 8, p='c', drums='none', pad='choir', gtr='sustain', fill=True, energy=1),
                   S('galope', 8, p='v', drums='gallop', gtr='gallop', bass='gtr', pad='choir', energy=3),
                   S('verso', 16, p='v', drums='gallop', gtr='gallop', bass='gtr', lead='A'),
                   S('refrao', 16, p='c', drums='metal', gtr='sustain', bass='root8', pad='choir', lead='B', energy=3),
                   S('ponte', 8, p='b', drums='half', gtr='half', bass='half', pad='choir'),
                   S('solo', 16, p='v', drums='gallop', gtr='gallop', bass='gtr', lead='solo', solo_scale='harm', energy=3),
                   S('refrao', 16, p='c', drums='metal', gtr='sustain', bass='root8', pad='choir', lead='B', energy=3),
                   S('fim', 2, p='c', drums='none', gtr='sustain', bass='whole', pad='choir', fill=False)]),

    dict(id='ultima-fase', titulo='Última Fase', estilo='metal industrial', lista=['boss'],
         seed=139, bpm=132, key=40, scale='phryg', gtr_lo=40, amp='hi', gain=45, lead_kind='saw', kit='indus', riff_fixed=True,
         human=0.0, bass_kind='synth',
         progs={'v': [(0, 16)], 'c': [(0, 4), (1, 4), (5, 4), (1, 4)], 'b': [(5, 8), (1, 8)]},
         riffs={'ind': [R('R R . R . R R . R . c . R R . .'), R('R R . R . R R . m1 . c . m3 . m1 .')]},
         mel={'A': (1501, 59, 72, 2, 6), 'B': (1502, 64, 76, 0, 3)},
         sections=[S('intro', 8, p='v', drums='kickonly', arp='up16', bass='rolling', energy=1, riser=True),
                   S('verso', 16, p='v', drums='indus', gtr='ind', bass='gtr', arp='up16', lead='A', impact=True),
                   S('refrao', 16, p='c', drums='metal', gtr='sustain', bass='root8', pad=True, lead='B', energy=3),
                   S('quebra', 8, p='b', drums='half', arp='updown8', pad=True, bass='whole'),
                   S('verso', 16, p='v', drums='indus', gtr='ind', bass='gtr', arp='up16', lead='A', impact=True),
                   S('refrao', 16, p='c', drums='metal', gtr='sustain', bass='root8', pad=True, lead='B', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    dict(id='boss-rush', titulo='Boss Rush', estilo='speed metal 8-bit', lista=['boss'],
         seed=149, bpm=180, key=47, scale='minor', gtr_lo=40, amp='hi', gain=38, lead_kind='gtr', harmony=True,
         progs={'v': [(0, 4), (5, 4), (6, 4), (4, 4)], 'c': [(5, 4), (6, 4), (0, 8)], 'b': [(3, 8), (4, 8)]},
         mel={'A': (1601, 64, 79, 4, 7), 'B': (1602, 66, 83, 7, 0)},
         sections=[S('intro', 8, p='v', drums='hats', arp='up16', energy=1),
                   S('galope', 16, p='v', drums='gallop', gtr='gallop', bass='gtr', arp='up16', lead='A'),
                   S('refrao', 16, p='c', drums='metal', gtr='eighths', bass='root8', lead='B', arp='up16', energy=3),
                   S('galope', 16, p='v', drums='gallop', gtr='gallop', bass='gtr', arp='up16', lead='A'),
                   S('refrao', 16, p='c', drums='metal', gtr='eighths', bass='root8', lead='B', energy=3),
                   S('solo', 16, p='v', drums='thrash', gtr='gallop', bass='gtr', lead='solo', energy=3),
                   S('ponte', 8, p='b', drums='half', gtr='half', bass='half', arp='updown8'),
                   S('refrao', 16, p='c', drums='metal', gtr='eighths', bass='root8', lead='B', arp='up16', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', fill=False)]),

    # ------------------------------------------------------------ sombra (luta contra si mesmo)
    dict(id='espelho-quebrado', titulo='Espelho Quebrado', estilo='doom / sludge', lista=['shadow'],
         seed=151, bpm=66, key=37, scale='phryg', gtr_lo=37, bass_lo=25, amp='fuzz', gain=16, lead_kind='gtr', drum_room=1.2,
         progs={'v': [(0, 8), (1, 8)], 'c': [(5, 4), (1, 4), (0, 8)]},
         mel={'A': (1701, 56, 70, 3, 3), 'B': (1702, 61, 73, 0, 4)},
         sections=[S('intro', 4, p='v', drums='none', pad='organ', fill=True, energy=1),
                   S('verso', 8, p='v', drums='doom', gtr='half', bass='half', pad='organ', energy=3),
                   S('verso', 8, p='v', drums='doom', gtr='half', bass='half', lead='A'),
                   S('refrao', 8, p='c', drums='doom2', gtr='sustain', bass='whole', pad='organ', lead='B', energy=3),
                   S('quebra', 4, p='v', drums='ride', pad='organ', arp='updown8', energy=1),
                   S('refrao', 8, p='c', drums='doom2', gtr='sustain', bass='whole', pad='organ', lead='B', energy=3),
                   S('fim', 2, p='v', drums='none', gtr='sustain', bass='whole', pad='organ', fill=False)]),

    dict(id='reflexo', titulo='Reflexo', estilo='dark synth', lista=['shadow'],
         seed=163, bpm=92, key=54, scale='harm', lead_kind='tri', kit='electro', bass_kind='reese', pump=0.4,
         human=0.0, snare_wet=0.4,
         progs={'v': [(0, 8), (5, 8), (3, 8), (4, 8)], 'c': [(5, 4), (3, 4), (4, 8)]},
         mel={'A': (1801, 61, 76, 3, 6), 'B': (1802, 66, 81, 0, 2)},
         sections=[S('intro', 8, p='v', drums='none', pad=True, arp='updown8', fill=False, energy=1),
                   S('verso', 16, p='v', drums='break', bass='whole', arp='updown8', pad=True, lead='A'),
                   S('refrao', 16, p='c', drums='four', bass='offbeat', arp='up16', pad=True, lead='B', energy=3, impact=True),
                   S('verso', 16, p='v', drums='break', bass='whole', arp='updown8', pad=True, lead='A'),
                   S('refrao', 16, p='c', drums='four', bass='offbeat', arp='up16', pad=True, lead='B', energy=3, impact=True),
                   S('fim', 4, p='v', drums='none', pad=True, fill=False, energy=1)]),

    # ------------------------------------------------------------ menu
    dict(id='sala-de-espera', titulo='Sala de Espera', estilo='indie calmo', lista=['menuTracks'],
         seed=171, bpm=96, key=50, scale='major', sevenths=True, gtr_lo=50, amp='crunch', gain=6, clean_rhythm=True,
         lead_kind='tri', bass_kind='sub', human=0.006, drum_room=0.6, snare_wet=0.1,
         drum_lv={'K': -2, 'S': -6, 'H': -16},
         progs={'v': [(0, 4), (5, 4), (1, 4), (4, 4)], 'c': [(3, 4), (2, 4), (1, 4), (4, 4)]},
         mel={'A': (1901, 66, 79, 3, 6), 'B': (1902, 69, 83, 0, 3)},
         sections=[S('intro', 8, p='v', drums='none', clean='broken', pad=True, fill=False, energy=1),
                   S('verso', 16, p='v', drums='break', clean='broken', bass='half', lead='A', energy=1),
                   S('refrao', 16, p='c', drums='break', clean='broken', bass='half', pad=True, lead='B', energy=1),
                   S('verso', 16, p='v', drums='break', clean='broken', bass='half', lead='A', energy=1),
                   S('refrao', 8, p='c', drums='hats', clean='broken', pad=True, bass='whole', energy=1),
                   S('fim', 4, p='v', drums='none', clean='broken', pad=True, fill=False, energy=1)]),
]

LEVELS = {'drums': -15.0, 'bass': -18.0, 'gtr': -17.0, 'lead': -18.5, 'harm': -24.0, 'arp': -22.0, 'pad': -23.0,
          'clean': -20.0, 'riser': -27.0}
LEVELS_KIND = {
    'electro': {'drums': -14.0, 'bass': -16.5, 'arp': -20.5, 'pad': -22.0, 'lead': -19.0, 'gtr': -20.0},
    'wave': {'drums': -15.0, 'bass': -17.5, 'arp': -21.0, 'pad': -21.0, 'lead': -18.5, 'gtr': -19.5},
    'menu': {'drums': -20.0, 'bass': -20.0, 'clean': -18.0, 'pad': -22.0, 'lead': -20.5},
}


def arp_events(song, b0, b1, pattern, lo=60):
    ev = []
    voic = song.chord_voicings(b0, b1, lo, 4, song.f.get('sevenths', False))
    for (beat, dur, notes) in voic:
        seq = list(notes) + [notes[0] + 12]
        if pattern == 'up16':
            for k in range(int(dur * 4)):
                ev.append((beat + k / 4, 0.25, seq[k % len(seq)]))
        elif pattern == 'updown8':
            ud = seq + seq[-2:0:-1]
            for k in range(int(dur * 2)):
                ev.append((beat + k / 2, 0.5, ud[k % len(ud)]))
        elif pattern == 'broken':
            order = [0, 2, 1, 2, 0, 3 % len(seq), 1, 2]
            for k in range(int(dur * 2)):
                ev.append((beat + k / 2, 0.9, seq[order[k % 8] % len(seq)]))
    return ev


def harmonize(song, ev):
    """segunda guitarra uma terca diatonica acima"""
    sn = song._scale_notes(20, 110)
    out = []
    for e in ev:
        m = e[2]
        if m in sn:
            m2 = sn[min(sn.index(m) + 2, len(sn) - 1)]
        else:
            m2 = m + 3
        out.append((e[0], e[1], m2) + tuple(e[3:]))
    return out


def render(ficha):
    song = Song(ficha)
    f = ficha
    kind = f.get('kit', 'rock')
    buses = {'drums': song.render_drums()}
    gev = song.rhythm_events()
    if gev:
        buses['gtr'] = render_rhythm_gtr(song, gev, f.get('amp', 'hi'), f.get('gain', 30),
                                         clean=f.get('clean_rhythm', False), bright=f.get('gtr_bright', 5200))
    bev = song.bass_events(gev)
    if bev:
        buses['bass'] = render_bass(song, bev, f.get('bass_kind', 'rock'))
    # melodias por secao
    mels = {k: song.make_melody(v[0], 8, v[1], v[2], v[3], v[4]) for k, v in f.get('mel', {}).items()}
    lead_ev, solo_ev, trem_ev = [], [], []
    clean_ev, arp_ev, pad_ev, choir_ev, organ_ev = [], [], [], [], []
    risers = np.zeros((2, song.n), np.float32)
    for si, s in enumerate(song.sections):
        b0, b1 = song.section_beats(s)
        ld = s.get('lead')
        if ld in mels:
            ev = song.melody_events(mels[ld], b0, b1)
            (trem_ev if f.get('lead_kind') == 'trem' else lead_ev).extend(ev)
        elif ld == 'solo':
            lo, hi = (f['mel']['B'][1], f['mel']['B'][2] + 5)
            ev = song.solo_events(f['seed'] * 7 + si, b0, b1, lo, hi, 'scale' if s.get('solo_scale') == 'harm' else 'penta')
            if s.get('solo_kind') == 'gtr' or f.get('lead_kind') in ('gtr', 'trem'):
                solo_ev.extend(ev)
            else:
                lead_ev.extend(ev)
        if s.get('clean'):
            clean_ev.extend(arp_events(song, b0, b1, s['clean'], f.get('clean_lo', 57)))
        if s.get('arp'):
            arp_ev.extend(arp_events(song, b0, b1, s['arp'], f.get('arp_lo', 60)))
        pd = s.get('pad')
        if pd:
            v = song.chord_voicings(b0, b1, 52 if pd != 'choir' else 57, 4, f.get('sevenths', False))
            {'choir': choir_ev, 'organ': organ_ev}.get(pd, pad_ev).extend(v)
        if s.get('riser'):
            risers += render_riser(song, b1 - 16, b1)
    lk = f.get('lead_kind', 'gtr')
    if lead_ev:
        k2 = 'gtr' if lk == 'trem' else lk
        buses['lead'] = render_lead(song, lead_ev, k2)
        if f.get('harmony'):
            buses['harm'] = render_lead(song, harmonize(song, lead_ev), k2)
    if solo_ev:
        st = render_lead(song, solo_ev, 'gtr', vib=0.35)
        buses['lead'] = buses['lead'] + st * 10 ** ((rms_active(buses['lead']) - rms_active(st)) / 20) if 'lead' in buses else st
    if trem_ev:
        # surf: palhetada dupla (16as) na melodia, guitarra limpa com mola
        rep = []
        for (beat, dur, m) in trem_ev:
            k = 0
            while k < dur - 1e-6:
                rep.append((beat + k, min(0.25, dur - k), [m], False, 0.9 if k == 0 else 0.75))
                k += 0.25
        st = render_rhythm_gtr(song, rep, 'crunch', 10, takes=1, clean=True)
        spring = make_ir(2.2, song.rng, pre=0.02, bright=4000, dark=1500, er=0.6)
        buses['lead'] = reverb(st, spring, 0.6)
    if clean_ev:
        evs = [(b, d, [m], False, 0.8) for (b, d, m) in clean_ev]
        st = render_rhythm_gtr(song, evs, 'crunch', f.get('gain', 8), takes=2, width=0.6, clean=True)
        buses['clean'] = st
    if arp_ev:
        buses['arp'] = render_pluck(song, arp_ev, kind='square' if kind == 'chip' else 'saw', dec=0.16 if kind != 'chip' else 0.1)
    pads = []
    if pad_ev:
        pads.append(render_pad(song, pad_ev, 'pad', 2400))
    if choir_ev:
        pads.append(render_pad(song, choir_ev, 'choir', attack=0.5))
    if organ_ev:
        pads.append(render_pad(song, organ_ev, 'organ', attack=0.2))
    if pads:
        buses['pad'] = sum(pads)
    if np.any(risers):
        buses['riser'] = risers
    # sala comum (cola tudo) + bombeado do bumbo nos eletronicos
    hall = make_ir(f.get('hall', 2.0), song.rng, pre=0.02)
    for k, w in (('lead', 0.22), ('harm', 0.22), ('pad', 0.35), ('arp', 0.25), ('clean', 0.2), ('gtr', 0.06)):
        if k in buses:
            buses[k] = reverb(buses[k], hall, w)
    pump = f.get('pump')
    if pump:
        for k in ('bass', 'pad', 'arp', 'gtr'):
            if k in buses:
                buses[k] = sidechain(song, buses[k], pump)
    lv = dict(LEVELS)
    lv.update(LEVELS_KIND.get('menu' if 'menuTracks' in f['lista'] else kind, {}))
    lv.update(f.get('levels', {}))
    mix = master(song, buses, lv, f.get('alvo', -12.5))
    return mix, song


if __name__ == '__main__':
    import soundfile as sf
    from pathlib import Path
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    ids = sys.argv[2:]
    for fi in FICHAS:
        if ids and fi['id'] not in ids:
            continue
        mix, song = render(fi)
        sf.write(out / f"{fi['id']}.wav", mix.T, SR, subtype='PCM_16')
        print(fi['id'], f"{song.n / SR:.1f}s", flush=True)
