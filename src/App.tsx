import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FormEvent, ReactNode } from "react";
import { Activity, ArrowDown, ArrowUp, Award, BarChart3, BookOpen, Bookmark, Bell, Calendar, ChevronDown, ChevronRight, CircleHelp, ClipboardList, Download, ExternalLink, File as FileIcon, FileSpreadsheet, FileText, Folder, Heart, Image as ImageIcon, LayoutDashboard, Link2, LogOut, Menu, MessageSquare, Moon, Maximize2, Palette, Pencil, Pin, Plus, Presentation, Search, Settings, Shield, Star, Sun, Target, Trash2, TrendingUp, Users, X } from "lucide-react";
import type { Session, User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import { uniqueModuleKey } from "./lib/moduleKey";
import VersionUpdateNotice from "./VersionUpdateNotice";
import Pricing from "./Pricing";
const BRAND_ICON="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAMAAABlApw1AAAB/lBMVEWenJvk39vt4dje2dahnZqioqLk2NCjnZ7h3rL1sa7XtqViXmGba1RvbnDKtanJs6j/AADZxrn/f3///wArKytjZWeionXQxLojDgRfVVdqbJSAfoOl4+P//39mPCp8fIF/gIKgcHDmsebZxLo4Pz96kpI9PkIAAP8+QER/Pz9yUT18fIF///+IVD6qqumq/6r/f/89PUAzZmYA//9GPUZ/fwB/v3+Bf32BgX/Bv8AAAADcw67YuqXLp5DhybYyKiX+/v6zh3BPSUU5NDBGOTJZVFFqaGnUs5swIxuVlZUmGxRnWVFNQjvEnIO1mId3dXbn08SKiIgbFhK7knrClnzl0L6OeGxwYlmqfGW6urqqqal+fn6VlZW4o5WVg3bX19epp6aNZ1T79/LY19XJx8a3trX7+vfKyspEKRv8+/nr5+Sndlz8+fdCLSJpSTl8fIHz5Nnq5eXs6ef22Nf79vEWCwZVVlZjTUH69O6OW0ZcXWFqamuVcV3AjXbXubnt6eYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACFdi41AAAAgHRSTlNlnRhh2pnbIQsF+Pj/Zl2cAZQCAVaqBmX/GxD/BAL/rvoGEdgGFPIB/gT/1QL/BAMCVwUBHQIEfHz/AP7+/v7+BP7+/v7+/f7+/f/+/v79/P38/v7///7+/gYEAwf8/gj4/vj2+/hOB/8t9v9t///9+Q1yC8//BP6w/vwI/f8IjsautQcAAB51SURBVHja7Z2Je9pIlsC5jI+0c/V20ufMdPfM7MzsXHvvgoBCCBlZsoR8iHBjLh9tO3bsxLk6+df3vVclIU5jQ+LMfl1fd4wB2+9X76xXohSI/YOPwC8AvwD8AvALwP8/AMZi7PPe4/sMxj8SQLG4VKm8EeNRpbJYLH44gg8BwEpLpRe9UYLxDwMAghZ/O/qlSrlcKZ2zIvu0NVBmpfIyUFQqj8owvq9UKsV3deAql7gmyp+mBsp79fqjN1+9eIHfHDx7FoDx36urq/+DDwLhZ0dHB+5bX5Tq89RCYF6mUyyWS3/87QsWYvVwq9WwbYuGY2tmo9NqNp+VKvXit/ByuTxXKwrMQ/ilkvfNwVE4EOl0NMtSaViWbWtA0F5AVdx1NVGqz8ur5wFQXCqWwcr/zkoxFmy2LV1V9awsG4YMI5vN6shh2ZpW7Rw230OOKJaKc4tKMwNwr2TdI7T71dVIu2HJ7jCUTCajKAiSVUETWqPdjoBLhBkprvyJAJRBnINgs9XQLBWmO8vnXS8U8KECgz9B9oSW1WgHGcq/zG4dgLH6Hs5+N7DQaXVskF/OpFIZFJkTEI2heLYE32cts6MFHne7YEp1dtsAe3tFmP3oYQQmFq0+A/LjQMsxEEJHmRVhRfh9gbt2pPnyIMbObhcAfRZ0sBhst8Du0dgVtPkeBCBwQzKAwOBaUYlUbbRazw4wvZVvE6BIvyDSgJCvcgPhFqO4CGhKpAOhBFIBWpauWo18ECJqce+WABjbQ0c8OFhcqGoFlJNMo8AhUBNcCRyBYiongO9ICYbVRh3US7PG05sC1M8geXUvLiLkunxkST5CMFwEQUBUhucHBXTmaivYrf/XrQBg2mLsLBQ8PGxYJD43fiFiViBwAu7MWRGNXE8uyIrVaoWx7Pv4AKxCrheOtqFkAGswKGFluM0IBtlD4DE1O0AAOlCrDfjrjx59dAAMPmdo/e2OleXmwxFSPbv3EYjvszwYcU+m4KSrdwKh88qj2Yzo+gBQx8TYs2BwQTNt1TUYt27oWQ2fcoUSW8+IiACzA6pAViPBcB0Ko48JwMqwptoD629rViHrHz2j4SL3nsFvXd82DHoMRgREaqcTmNULrgtQhPD5QzjYacDsKzDXNEQIkimAprjh9xEYIh0IN0AVIIFqavD3yx8RAFInaPyHSEfLemWDa/fI0NNCRvZHo4yb0MiI6DHW3LplBc7PKmXGq9MPDsD2zorl2O8CC1otq6CUufX19U34P8cLB1cLmVQuRwTcbDKch0o7wyWgzAclauR9t17cqxeLxTrlxg+rATDXEgtFGpaR4R6bI4TNTc7gIhgugchgGbIpvSAAlB6ArLYPn4EX7GFeKbEPqwGuYgb2r6m8chNhJ4cIm4DgBkwiWPcRCBUUdLIhYUToBQDQCvf+xIvi9Vea0wJA6CztnUH8iba1QpbLYbiBsofgBlAigFnnBEIFOi9MhQpABwUoS9uQjc/rZ2fUfrxBZRS4xvyfHQXB/jXVyPChuAME5AhuAMWFDfAYojQiNzCyHgCqIItrtKyuScH374PBYBj+7zJepnwgAMa60cMGX3TlwMa9lYvCI42L4CPwgo+SEj5BAJQXoJxDL651WoetNo7DZjBUZNfuAwemFL9ePzh62Wrb2UxuM7dJg4cfXEFSNcQR1r3wk/HcACJTBojRiDgAWRoHsLROu91pNBodWBYthI+6Z7RSmjtAkRW7Fzj/5J+b3uAIVMIBgkeAhmOk1rkbCH0QGTlNhgwNvRrMyHIs3kPCzksbtMCuF06nA9iD3xk+PNTInnuRZ9OLoNR6UDI5HwHYDRAYZO1oQ6gC2QWg5K1DNMDgStkDfcLutGCNwCp71zCj6QDqdXhnJ67R2p0vVnLr6341kEygHj+BMCKRGtYpUXAAnrnJurKu/AXq4sWbF93ydVrY0wDw3kmwocHqq5DtlZ2Yx/wIqAROwAOlMCJeUGBUImdBfCqi4D3UvSP5cZFDTaPmYQhSfnG+ADAfGIFw7S5z6UUg7dnSeoqnYh8BqSCXMXitjTAgNw+69MjgLiG78gOBamntCACUFucIgMklFA4etjSYfiPTK+DcFopIYzyPuQQUZ0hqsi0XQBHr/QxvUxhet6IAAxlqdiSwWLmGDgJTzX842oLVY0Huyd8HkfPsCOYzs44PMVLiYzQcBQ0HOHMkt7tkwLkXWY3nO9EGthsLMP/1eQFABjg76ML826qaHZBfJDLPkkhanHZyZDSdTG/eU1TgZTwADEXoTW5hIYau2g0gqEzd8wpcnYDZ0cVhR3N4Dk6NQCAtuAQgETwmj5XJhrx5zxGBt3QWMO5yLSs6M6ACrYM6KO3NBaBeitWDzUPNAgPK8Mjj1REeAxk2hlUubiZHSRoI6GHK9fccrRvodwjdcc/3AWB6hnTQgXwGoZvNAQAjcgBKCJz/jFjD0PBzCE8QixuCEaaT4SoQawf3B8RPiq6L8AC3O1ZAN4B8dlacSgeBKywIsuLBQgMX8LJIX77h0wa+KJ4TmGQ6GfLdVB9Anw598ovlNepAOzwMM9F8nQUAN1HY0cso7lxQDZHz1UHDFDnxrQAga0KAXMoTfBCAlvt8LU2Ftmh92e02CFaqzAwAIZQFmy3s/9CyJLfZN/wI3sTTECCZAYAhDSii0jDc1jxHUDUtcMDKlSlqosBVHkDbdtkCVZQD8m968roAuYEnPN9VlONU72vPeRTZK/C8VRIR2NGXXQiAe/PQwGEbUjwF0fWRCui5hKcOn5NzluPjY3pwDDN9LJ5CBVBtIZKEF1wRoXbYPMJNqNkAygjwEkzIsmtqNpMSPYjR4vfsqfcIpHSVss+xUF56ClAQQMEvSLkuVCaG2moGZwdwfUCzbRsBUj376HNhLuE+/MfXyPt88JmHQd5Jdm5cwgJAPNDdTmTKNTmenqHMUzJ6p/UMFvnFmcNoqX4QhoW8zddi/gHSf7m+f6L3RqGwu+s4ztvdXXhU0E/AWhSDv7Tr1NI1eK2WNk0zXYMBXxxdyXkRIOMLQmCuWS0erk8Th66qhSqlWHGhUbWy1G8btJf9k920N7ZMs5qgUYVH5pYDDHqhBvI6aVOS4nFJwn/dkYxXgUC4BK3WvERm6UZW6zyeHQDCwIuzg2fBhq3K3APWPevf/HL92NBBtA0YXO61Nck31oAhnTYTkgQvScnkTj6/k8z7xk48YdacgpHK+drZCODYFqSCRmAOANwHDjXy4MH4o1yS+K7wNHwAcd9kD4+dnR38EpfMz2CtwDeSZb6+yVposbYWKM0MUBYANsbQ/gCaU052na2ET3ppUHgSk0ubHDlAJ/mkVK3pqVxvhzkDq2irZmEqmx2AJ7JWx5LdxpWXv5QCuONo+cfPPE37jjfEs5Jj9Cc/GWtqcy4AlTIU0+1GIdOrdShf5YzdtCt+YsB44gPDP+E7+Z2dQYB8sgoE615RKDJxozongL2Fjib3SnpOooD8Gz35pRGmPzT3Oz3v7dcA6kBxV55iQ7Bgd+bixATQsOUMX6J7NfClYyZ83jsk/JD1+MQfRIiDDkydlshZHoVwx9/qtMPzASguaJYsYzGkuKsQxSikR9l/b/JHmH8+PwJBvBaXaroiIimsih3wYavTCs+eiRGghABZy1F7K2IFw/9EgBFRE4UeQhCvxiVwg4ziZjILChcrPo9SAgEqC1pNV2uq3FsDYwTaGOHAE+J+fnj4vSAuIYAh9jwLkMls3HuaFwBeQZlNrXsrEwhBI9PXzQGSUk1W3F2rjKw68wXQalbWSGG7Kue58CSA0Yl3ghMAQEQ3+DUXZKLYYpyjCWEpRL0eLj+4wLUBklcBmKrYZOa7yqrWmp8TNxp2NrO+6XmAARXmyBw2Qf5hgv5MgJVp1t3/AII5AkAx3bDkVK+npsgDQXQ6gOQVADW8CIo3h4Aha7fmYkJFysQNFSYl63ZGlcvBMmIgC2MaGIXBQ+nOCBfGMFQruAsCVZczhtU+nRPAWbBtyjAlqq4MZ4E5Apgq7nbgtgesZ+SM2j48mgcAVKPvW5qcKagF2mkUABuJ6xaiXkU0VMy5XgyRjsKQXACCTLZzOIeuhCintYxsgRtQxZjLAcDWOABpMsAAQz+AIwDAg23I/XMFkGVLpZazAPAq0fEqGAsw5nkoJryL78CIBMBcTCjYamRlNZvaFH2qYYCrq+lRehgCwCtxaAfOUNWs2plPFCIf6KhyFrdJRwEMLuUne4H7iltJx/2JQFRDqIJC1vrf+QLQVenUXgeA3mJmcDUjxePxq6xoZzRZwjHc/XIsrO323ACCrTZe2p3JUGdrvX81hkLjA5KdwuEoR4j3F3XuqxhNxWtxSAQGXffFuys6AITnCyC27GA5/HZrw2dCVdM0Iyb2tMbbkQ8ljv2tRhWH1PcGKa0rtM2pq3gt0bwBYE6yfOfo+MShZhAxpJ23uwXeVSxQ3zBBDbhRAHGoJWDhArQ17DFim7EWMRPxnSRfgsbNgkJ7IrhDM1eA9wBAFyelvH5Kgqugmi4Yyv7+sXvd06Xu1Kqjm1o8QSdM57OC10qVDb1QS8STYhmdcC6paWCoePGKPZdSosw3OFoWyK/LOWpoQRoDDWAtYTq6se9rUKew5exEQAlDOiAJV0xHRbHFoF4uRDRJvCyBCvB3QdViWap9yj/vNL8NDr4Dv04NLQIwd439XjsqJZr9hh4ZBBBfYeFuyLInvyF67gUzzgEwDmGzGmoJx1Ht1jw2OPDyL9Z9H7EssaQBAFAA+oC5hX/O3ZR0KSDQGk51oLklXNcsGO4ugW/sK7umFBdufEnbHJCJbceJvO/ulR/Ouj9A1+DtfYFtggwB5NCFsadovj2h+edi+PdN9Rp5ch9A0u2lu8MwLi+FGk52TQ4QN2m/AJYzlq05gRArTXOxwVUAL+CXrMLvgzUZAmAWS6ABben7+8oJhZ9d+lQM7rvkMFGfgAri/dkA/wOLEzYGP/IZxiAMRhDDjJOaRKEoWf2MtxihmtPsVfjbb+YA8KbMFgO2ZokYZOymEwQAUftk18H9Fj620k4Bt2Sw0uAA/aFIaAADD6QMN32vJcya/qeaxCMteAnfFi8AQKA0Hw28gd+zoGlQTVNflxoSG5CJt3Z1aq641SiIknYoJzhmggP0EcTXIGjp4J74qldVY2itiUCEJTXGIbDCbM3UAnvzAagwXBVrKk/DYOAIAAOm3L8qIATMyum0OaZRjUkM03V/kQTPr0mimQpaUuiyqazVaAQgC5TmA7BEAEYmt7kOIaNKAH31aK8swsJoXGlHfiGSwkCecM2Mdgrw8hWr0Qn8MB8ASGX1YKdRwGtXN9cN6ght9LbFegWRvxYaXZu60gLlWn8Lw30EBV1uHTvhaqMTnioLTAFQip3jFoecVXLPAaDqAvgZTAgoYFsDpfXQXoco5aom+PHQPgjZkKkLAGyus3kAsG9L5TNYEQCAsf58/bKWAFM3zQH5oaY4KaB7TpafA1RrDlR+IwjieQ6Q1bNWPP+M/XkuAHvFGHuWl6CcI4AIWvkAAERCJYf9uupkAOHKtYIu6/jm8QB6rXWKH9ddmh3g4fl5LBbOx+GvGmBCuukDcAkgJRynjpVLqAkmekFcVBSXdNWxV4f6AKLchFSnenoajsXwb896qcH95Yfvlh5IEl0WsCkANvoBIHRgIWcU0okpALCkw88RFKrDAPmqnspBIo5Ip/lw6B1bjs16vdD38M/deysJfl3DZs7VgN+GzF2FX4SiTwXg4CW7sleFDgNkZKcaj0ajwSXcqJ4J4D4rhkKhe3EpnYZCwZgEgJdqYBV3JUDCoY+SwbvHASgy1bOn+eBZaHkmALbMQiwcjK9s4KUcVGj1A2wIgGNMn6ljrOImACRJYATAj3wAwBAdABQAgE9EPh8NhkOsvMRuDvDuITsP5pPpJwjgXI4DKHAAvhIYC8BrUgBQUrQhPAYAqsFCBAHW4s1TvOTpfAaA5XLsq3s7KwDw5Ak4AQHEOcDWtkfAAXDrzElMBKAsDAA5us5sLABl+7W1hHQKAGy5fnOAh8tFtnQPwmR6MsAuB8iNAugnIBNS+CJoDICS49keqo188sESY+/u3xCArpruvl8x0xzgib4/DkDhbesrAFwnVujKP3Ti0QAn4ALU8cvH7+Is3hgAjO/gZTNvuhdk6coYgLe0Fs8dYxi9ohrCpb2xD1lPGRNGAUBPgwMgwE7yAQstL8+ggX6AXaXnxFt+AESjxRqsBIZapV5H1wXA/hUtLBKjNXCs84QOq4R4NNhl7OHkq1+n18AuLN17AJwAATa2HLAu7LckpEGAvqY0B0hg5YSG7tOO0BQBKLpXkcSbdOnlDADs5WG0B3CyPxrATL/FarSGS92BXru/r570VXPYz/LL7wfANotQX/TlEfv8uwkA5Qq7AgA18PPPBPC2D2B7e7uXi2FFn94a3uyQ/CtHTw8SvN+srkk+8QVBvm3qCuomSc9AFAqx5aX7ExTASmwKH9jeJgKshi5HAoy8cGssQLzfvaUBAMzDBJCkKDRDGPV8YGubdPAEnMCI9ExoAGBtbRJBfNzwhytcD0B0AssTGngcuioPsElRiD478OMGSMuNyDnZN2rjANaGAeDhylUA0gDAJSYTFyAOJlQaC4DnMhX3JmZiyIOhe2uJrTS3IUhlgwAbExSwBj69coUK+jNGPm7LJzV3qwfWNw9CYEKfjxFvby/GFisTa6Glcuz7B/nkFhoRpbJ9ZSzA0JWva/jctQCS0XjtklfZBADFXChWOh8HUCzS9sFEgIcsFOResJ1O/wyZ4KS24gJMsiH6ik+uTCAYzNnJZFRK67qZ9AAwCyy/Y2NtHCAmApTxHK+jaBIAUAUAoO+mpwZIcAAPYSoA06klvHdDFjiL/XlSFihdsSJj5UX0AqwWeBzCqzwkWGBubY13AjGoe+QnmAIAq+2EJPY18/HgAdub+CmaMjZPJ28xLbLYH+/BkiYt/NjEziECpNNDmWBA/gS+TmXxykgAaRSAV3ejB4RjsR/ezeHi7/fNfPrJ1gYRmBsegCAYC7CBboMIRHCF9F7dJ/aU4wnwgGcsVpz9Iyj4ScpTySuINkCePoCNcQDb/Ae2N6jte6X8XuFKDWuIoc2LIzahuYimRXuYV30E5ZzhZ1mTUOyAxGmseBCAyzYuGXMLomUQvCsxsMwZKb7XuOaeIDWbL7sHoQmFaLEMBv5iitZiiMW+Ax1g5KGPmWz0AWwPdKn7AcQPJNak8cNLHd6FCpTSmhfdyefdVIrYd56iO40HIrLuy9NTKU3dCbMHIGxohA6oyt7GBEhOcAUAf53a65S/46c4/1csBMplsQt+9Se62TnURBdNKY1K2CIA4RLbwwTEwB+4r0yS35c7XN+Af/j8h6Y72WAKgFAsdtA9unsvnpdwe2PFAxBesDG0WzOgk6vEp7fEXePJPwgfda9ciF0DABtES8uMhaMQjUxzRVrxA2zfHGCtD4Bq0CrMfjQUu84JK1MBiJOFwncDgXs/QsL3ourPVxCMWiMMCb/G3fy0mb8XuBs+CrPe35wTAB2rCzo4X1p+EYrCMtkDuFIHA7M8Svw1vkMIrhsMlZcx81zrnPBpAUJLfAF0cAHlqQhDYwmwUvIRJOjqorURM089RALgPRRRBbPQvAH4Arp+XvxPBEj4ALxg6kPY5mS9pzCiUstiaOrdIeXzwXP23bvitc94ugbA0llo8dHB0csoBNK0bwwRbGz5X6bSdWuoXF3rNzUwoFLs0bul0HXPsb3mOXO4ygzmJbNfwiEErCN+wkHVRHpI/CFfkU4Pg2fsJofwXhPgPBY7j/radQNmtNFnRd6rwhXGCA8jDhYUpkDxwQEYQy+oDhD4tEAU8M82HxOThDd28g9CbOndTQ77u+5RhewcvOA0v5JOj0DY8I3EtGMD+yjBu7Gpi4dZAKC4C4XYQbQZNUcSeNM+PciGmUjG7y2VWPH+Bz7pr1cZvXv2Mh9PpNMjGLZ8GNuTspzLh2u8+D2QIvTuwx8WieNzqlMOYI0TSYu9mxEQW2MJ/MqBF02zGpfuLS2Wb3z68fVPfMXzuovhaF6q4gLhCY7RCC7GxsDgz/J3AcAKzn/93U3Prb0BACNXDh7mzSdcB0/GGNOQPflFJ/FheZG4t1xiD691Nt6MAKiDUKz87OIUFq9baaGBERQ9Qf1Cu4OfgyCdRh/HYotLsdjHBAA/eIjntjWbcTPtOFz+EbY0gDH8mpnIU/ckFPq4AJjQ4E8eXVz8WMULQVzxxyCMGXR9VPTi4uisPMvBzTcDuI8556DbDQfzh1wLJPv0CPA2mH2oH7rdgyX28QG8JVM3erFSrVJ9/cR54h/pMSzw7BY/DyF68fIgNvO4MQD1W/DuD48fwFRChe3s7u6+fUvC//STKEUFxBPP0x3nrZNO4PIr/zhMd4G4NQB+2yK8trYL1R1e1Wp6sroEHkXPQeg65ZX4YZNmv7zHbun4fhzf7YWWuRaOYLl/L36aT0qJ9NvdQQQX4q2ztSYlT09/xKV7l68fl28TQFwUVQSf/jvdB+UQ94DBF3Zx/PQZHwjwFgdeKZ6Qok38ZAZaDlueyy2yZgT4bo+J1T7ooXv37t0HycSurp+cvEIIwbD76k+6/qomJR/cvfu4eyTW7p+HPgUA4QtQDbO9vb99HmOw3izgEU+/evVq9xUSAMerEzzRyUme4qdiMGjS5H9CtzJi7N33FFOPngUi1Zqu7K+v7//q5C+vSA2vXp3s7+/j9TWNBfdeTIv1TwpgmZW+PTsL4Y5m1dFlGa+nQYJXSPDqLyD/Oh6mpKt257AZrJ+dnX1b+nTuxSQgwsHAQqMt2Sp+GFIcX0UagPmnkxfxsC2n0Wp1FsLB8Kd1P7JinZVC0VbDtvBEfjxFBjTw5Zfrygla0AnHScl4GKpTs22znQ+GSqy+9EkA4B2tDo6OHi80pAZaDx1ljKeMPn/+Jajgp59e/Wr/y+f44SqZ359Mdcw4aoFi0ScQheg84YumZDsOn348uxI/K/H8+fN1RXfe6gqw4CnCWZXfIa5ma6bWaDUvDmLskwAol541mxJ+yLD3IclMCgFABWBB+wiwmVJ0POLbQRuCAQCH3U/gbli401n+a7jV1lTVI1DvgA09x2nPKZe6cUxHu4EFWfQRVpLf1jqtaJhd53jpDwfA8HZSDt7P4c6dO7p+B1HkFMpPBx7TSYqbm5ms6tg1Pv2aBipoRxYZK90+AB5NDAAW3Uvqzh3hqNnMJgHk+BG7qVzKwFOPxCCATmRxyhNRPyRAmZWL9TAeQKT6ASxVAavxzn+k82rUmic+jUYnGK6X55DPZgLYK/2tHo52bDHxAsCyVDkFgad3/iZ9QNWTnQ/0Arrs6jYBFosxFmi3XQD1Dr+NgGO5p1C4AEphUH6tEQ2GYqxYvF0A9IBGw3JtX9wH4Rsrm+k/Ghw/n+obeK/NSICxMrtVE2Kxyl/PQgHbVtV+ANvSfQB4cNZIgN/+W+V2o9AeK4bCwUi//ADwjW17Z7rRGa6KkrW0AQBNiyxgIL3NmwoWS7ESJDH79QCA3QPgpxjjpzv75cdk3MHbqVVKtwsQC3Q61uu+HKAigMXvsJnyjmEeBtA6eCesSuXWAO7HfvctCwU0YUGvX/sBSAXe3Xbkfhdw80HkVgEgflTOfB6Qzb6mFCYAMA5xAIPOD/0EAXBPPdhqP+Wmc0cAWALA7gew7D7pLes3tha5dQD44bbwAPW1DwBvqYzHOHiHYPstyNYIwBIAX9+eD0AdGsI7S7kW1Lt/L8TR8QDIYPHbLd8qgDjyQ1RxeHsdAlDptkRPQToCSI0C4HfvfooApdKbWwKgQ1feH7afCvlfZ/mNDzgATq8qp7z71chqfxDldgYArHxrAEVxaswdCjx0e4J+ADoUajwAvgdWBOxN+bYA+BmGlioA5B4AeoFNAG4xKg8UEi5AoMRuSwMxcRCpACALcgGewjNXA4Cj2AuBxUpl1luN3xCgjABoDHQvMVLAax/AN5jJxgL8xoKVA/eCUrlUuaUwGltcjVBE5AqQRR4AgKc4vZMAbOs1dom0BlRDn1duDYC9WAz8mkz+tfyHP/Rc4OlT+N+2eEGa4UcPagM2dAcAfoNrAigJv77NrsSb1YWI/dR6Lf++HwCxJgHAO6GYaDTAC0pff+zb+/qXZDCBi4GFL1S/C+BAxxAAqb5SSNjQU4uquQUAKMduUwPEUC6vrn6BXklzD+Lb36BncAA6AnhAAzQiC4FAZeYsMIf2Or+z7ddfrX7x63+h2f+GqjXVO2l7BABNPd13798/iQ2Of+ZG/Oar1dVfAwVaiDoOAGV37WYuuzRz2qFxhVms/O7rQGD1Cxh33MbE78EHQG6UPLC4uFhyF0SfzA5NTxGeTF/9x1cvvvonMf51dRUEr/QC/tyEx/F/doC0Q3rxuRwAAAAASUVORK5CYII=";

// 切換區域/步驟/打開閱讀時畫面回最上面，避免停在上一頁捲到的位置。
function scrollPageToTop(){window.scrollTo({top:0,left:0,behavior:"auto"});document.documentElement.scrollTop=0;document.body.scrollTop=0;document.querySelector(".main")?.scrollTo({top:0,left:0});}
type ContentBlock = { id:string; type:"heading"|"text"|"callout"|"list"; title:string; content:string };
type Attachment = { name:string; path:string; mime_type:string; size:number; uploaded_at:string; uploaded_by:string };
type Webpage = { kind:"html"|"url"; html?:string; url?:string; name?:string; title?:string };
function normalizeWebpage(raw:any):Webpage|null{if(!raw||typeof raw!=="object")return null;const rawUrl=typeof raw.url==="string"&&/^https?:\/\//i.test(raw.url)?raw.url:undefined;const title=typeof raw.title==="string"&&raw.title.trim()?raw.title.trim():undefined;if(rawUrl&&canvaEmbedUrl(rawUrl))return{kind:"url",url:rawUrl,name:"Canva 簡報",title};if(rawUrl&&youtubeEmbedUrl(rawUrl))return{kind:"url",url:rawUrl,name:"YouTube 影片",title};if(raw.kind==="html"&&typeof raw.html==="string"&&raw.html.trim())return{kind:"html",html:raw.html,name:typeof raw.name==="string"?raw.name:undefined,url:rawUrl,title};if(raw.kind==="url"&&rawUrl)return{kind:"url",url:rawUrl,name:typeof raw.name==="string"?raw.name:undefined,title};return null;}
function getWebpage(item:Content):Webpage|null{return getWebpages(item)[0]??null;}
function getWebpages(item:Content):Webpage[]{const list=(item.custom_data as any)?.__webpages;if(Array.isArray(list)&&list.length)return list.map(normalizeWebpage).filter((x):x is Webpage=>!!x).slice(0,10);const single=normalizeWebpage((item.custom_data as any)?.__webpage);return single?[single]:[];}

// 內容五大區塊呈現順序：預設與編輯表單一致（內容摘要/純文字 > 內容積木 > 匯入網頁 > 影片連結 > 上傳檔案），
// 編輯者可在表單拖曳區塊調整，順序存 custom_data.__section_order；舊資料沒有就用預設。
type SectionKey="text"|"blocks"|"webpages"|"videos"|"attachments";
const sectionLabels:Record<SectionKey,string>={text:"內容摘要／純文字",blocks:"內容積木",webpages:"匯入網頁",videos:"影片連結",attachments:"上傳檔案"};
const defaultSectionOrder:SectionKey[]=["text","blocks","webpages","videos","attachments"];
function normalizeSectionOrder(raw:unknown):SectionKey[]{const list=Array.isArray(raw)?raw.filter((x):x is SectionKey=>defaultSectionOrder.includes(x as SectionKey)):[];return[...new Set([...list,...defaultSectionOrder])];}
const getSectionOrder=(item:Pick<Content,"custom_data">)=>normalizeSectionOrder((item.custom_data as any)?.__section_order);
function parseSectionOrderValue(raw:unknown):SectionKey[]{try{return normalizeSectionOrder(JSON.parse(String(raw??"[]")));}catch{return[...defaultSectionOrder];}}
// 步驟父層：存 custom_data.__parent_step_id（同區域另一筆步驟的 id），舊資料沒有就是最上層。
const getParentStepId=(item:Pick<Content,"custom_data">)=>{const v=(item.custom_data as any)?.__parent_step_id;return typeof v==="string"&&v?v:null;};
type StepNode={item:Content;depth:number;number:string;parentId:string|null;hasChildren:boolean};
function buildStepTree(items:Content[]):StepNode[]{
  const byId=new Map(items.map(x=>[x.id,x]));
  const parentOf=(x:Content)=>{const pid=getParentStepId(x);return pid&&pid!==x.id&&byId.has(pid)?pid:null;};
  const children=new Map<string|null,Content[]>();
  items.forEach(x=>{const pid=parentOf(x);children.set(pid,[...(children.get(pid)??[]),x]);});
  const sortSiblings=(list:Content[])=>[...list].sort((a,b)=>(a.sort_order??0)-(b.sort_order??0)||a.created_at.localeCompare(b.created_at));
  const out:StepNode[]=[];const visited=new Set<string>();
  const walk=(pid:string|null,depth:number,prefix:string)=>{
    sortSiblings(children.get(pid)??[]).forEach((item,idx)=>{
      if(visited.has(item.id))return;visited.add(item.id);
      const number=depth===0?String(idx+1).padStart(2,"0"):`${prefix}.${idx+1}`;
      out.push({item,depth,number,parentId:pid,hasChildren:(children.get(item.id)??[]).length>0});
      walk(item.id,depth+1,number);
    });
  };
  walk(null,0,"");
  // 父層形成循環等異常時，沒被走到的步驟當最上層顯示，不讓內容消失。
  items.filter(x=>!visited.has(x.id)).forEach((item,idx)=>out.push({item,depth:0,number:String(out.filter(n=>n.depth===0).length+1).padStart(2,"0"),parentId:null,hasChildren:false}));
  return out;
}
function stepDescendantIds(items:Content[],rootId:string):Set<string>{
  const out=new Set<string>();let frontier=[rootId];
  while(frontier.length){const next:string[]=[];items.forEach(x=>{const pid=getParentStepId(x);if(pid&&frontier.includes(pid)&&!out.has(x.id)){out.add(x.id);next.push(x.id);}});frontier=next;}
  return out;
}
// Canva 簡報不能抓取存檔（抓回來是空白殼、Ctrl+S 下載也顯示不出），改用 Canva 官方
// embed 形式內嵌呈現：canva.com/design/<id>/<token>/view?embed。原連結保留另開分頁。
function canvaEmbedUrl(rawUrl?:string):string|null{
  if(!rawUrl)return null;
  try{
    const u=new URL(rawUrl.trim());
    if(!/^(www\.)?canva\.com$/i.test(u.hostname))return null;
    const m=u.pathname.match(/^\/design\/([^/]+)(?:\/([^/]+))?\/(?:view|watch)\/?$/i);
    if(!m)return null;
    const token=m[2]&&m[2]!=="view"&&m[2]!=="watch"?`/${m[2]}`:"";
    return `https://www.canva.com/design/${m[1]}${token}/view?embed`;
  }catch{return null;}
}

// YouTube 影片不能抓取存檔（抓回來是空白播放器殼），改用 YouTube 官方 embed
// 播放器內嵌呈現。支援 youtu.be、watch、shorts、live、embed 連結，保留起始秒數。
function youtubeEmbedUrl(rawUrl?:string):string|null{
  if(!rawUrl)return null;
  try{
    const u=new URL(rawUrl.trim());
    const host=u.hostname.toLowerCase();
    let id:string|null=null;
    if(host==="youtu.be"){id=u.pathname.split("/").filter(Boolean)[0]??null;}
    else if(["youtube.com","www.youtube.com","m.youtube.com","music.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(host)){
      if(u.pathname==="/watch")id=u.searchParams.get("v");
      else{const m=u.pathname.match(/^\/(?:shorts|live|embed|v)\/([^/?#]+)/i);id=m?m[1]:null;}
    }else return null;
    if(!id||!/^[A-Za-z0-9_-]{6,20}$/.test(id))return null;
    const params=new URLSearchParams({rel:"0"});
    const t=u.searchParams.get("t")??u.searchParams.get("start");
    if(t){const m=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);if(m&&(m[1]||m[2]||m[3])){const sec=Number(m[1]??0)*3600+Number(m[2]??0)*60+Number(m[3]??0);if(sec>0)params.set("start",String(sec));}}
    const list=u.searchParams.get("list");if(list&&/^[A-Za-z0-9_-]+$/.test(list))params.set("list",list);
    return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
  }catch{return null;}
}
type VideoLink={title?:string;url:string};
function normalizeVideoLinks(raw:unknown):VideoLink[]{if(!Array.isArray(raw))return[];return raw.filter((x:any)=>x&&typeof x.url==="string"&&/^https?:\/\/[^\s]+$/i.test(x.url.trim())).slice(0,10).map((x:any)=>({title:typeof x.title==="string"&&x.title.trim()?x.title.trim():undefined,url:x.url.trim()}));}
function videoEmbedUrl(rawUrl:string):string|null{
  const yt=youtubeEmbedUrl(rawUrl);if(yt)return yt;
  const canva=canvaEmbedUrl(rawUrl);if(canva)return canva;
  try{const u=new URL(rawUrl.trim());const host=u.hostname.toLowerCase();
    if(host==="vimeo.com"||host==="www.vimeo.com"){const m=u.pathname.match(/^\/(\d+)/);if(m)return `https://player.vimeo.com/video/${m[1]}`;}
    if(host==="player.vimeo.com"&&/^\/video\/\d+/.test(u.pathname))return u.href;
    if(host==="www.loom.com"||host==="loom.com"){const m=u.pathname.match(/^\/(?:share|embed)\/([A-Za-z0-9]+)/);if(m)return `https://www.loom.com/embed/${m[1]}`;}
    if(host==="drive.google.com"){const m=u.pathname.match(/^\/file\/d\/([^/]+)/);if(m)return `https://drive.google.com/file/d/${m[1]}/preview`;}
  }catch{return null;}
  return null;
}
function isDirectVideoFile(rawUrl:string){try{return /\.(mp4|webm|mov)(\?|#|$)/i.test(new URL(rawUrl).pathname+new URL(rawUrl).search);}catch{return false;}}
function hasWebpage(item:Content){return !!getWebpage(item)||(item.attachments??[]).some(f=>attachmentKind(f)==="webpage");}
type Profile = { id:string; auth_user_id:string; username:string; chinese_name:string; english_name:string; department_id:string|null; role:"director"|"manager"|"business"|"sdr"; status:"active"|"disabled"; deleted_at?:string|null };
type CustomField = {id:string;module_id:string;field_key:string;label:string;field_type:"text"|"textarea"|"number"|"date"|"select"|"checkbox"|"url";options:string[];is_required:boolean;sort_order:number;is_enabled:boolean};
type Content = { id:string; custom_data?:Record<string,unknown>; module:string; department_id:string; title:string; summary:string|null; content:string; tags:string[]; status:string; is_pinned:boolean; created_at:string; updated_at:string; start_date?:string|null; end_date?:string|null; start_date_mode?:string|null; end_date_mode?:string|null; meeting_date?:string|null; resolution_summary?:string|null; reference_url?:string|null; reference_note?:string|null; step_code?:string|null; sort_order?:number; version?:string|null; effective_date?:string|null; stage?:string|null; blocks?:ContentBlock[]; attachments?:Attachment[]; source_type?:string|null; source_other?:string|null; source_screenshots?:Attachment[]; video_links?:VideoLink[]; created_by?:string|null; updated_by?:string|null; created_by_name?:string|null };
type Signer={id:string;content_id:string;profile_id:string|null;signer_name:string;signer_department_id:string|null;signed_at:string|null};
type Employee={id:string;chinese_name:string;english_name:string;department_id:string|null;role:string};
type DirectoryContact={id:string;profile_id:string|null;group_name:string;chinese_name:string;english_name:string;phone:string;birthday_month:number|null;birthday_day:number|null;hire_date:string|null;photo_path:string|null;sort_order:number;created_at:string};
const signerKey=(item:Pick<Content,"id"|"module">)=>(item.module==="supervisor"?"supervisor:":"content:")+item.id;
type Tab = string;
type SystemModule = {id:string;module_key:string;title:string;description:string;icon:string;is_enabled:boolean;is_system?:boolean;sort_order:number;page_config:any};
// 「公告與會議紀錄」已改為一般區域（2026-12-28 使用者要求）：可改這是什麼/位置/內容格式，也可刪除。
const coreModuleKeys=["onboarding","sop","links"];
type MenuItem = {id:string;parent_id:string|null;module_id:string|null;label:string;icon:string;route_key:string;sort_order:number;is_enabled:boolean;visibility_roles:string[]};
type RolePermission = {role:string;module:string;can_read:boolean;can_create:boolean;can_update:boolean;can_delete:boolean};
type PageConfig = {layout:"cards"|"table"|"steps";columns:string[];showSearch:boolean;allowCreate:boolean;allowEdit:boolean;allowDelete:boolean;content_format:"general"|"announcement"};
type CardPref={content_item_id:string;color:string|null;pinned:boolean;sort_order:number|null};
const cardColors:{key:string;label:string;hex:string}[]=[{key:"yellow",label:"黃色",hex:"#eab308"},{key:"blue",label:"藍色",hex:"#3b82f6"},{key:"green",label:"綠色",hex:"#22c55e"},{key:"red",label:"紅色",hex:"#ef4444"},{key:"orange",label:"橘色",hex:"#f97316"},{key:"pink",label:"粉紅色",hex:"#ec4899"},{key:"gray",label:"灰色",hex:"#9ca3af"}];
const cardColorHex=(key:string|null|undefined)=>cardColors.find(c=>c.key===key)?.hex;
const builtinRoutes:Record<string,string>={dashboard:"總覽",supervisor:"主管公告區",favorites:"我的收藏",accounts:"帳號管理",audit:"操作紀錄",system:"系統控制台",settings:"個人設定"};
const allRoles=["director","manager","business","sdr"];
const iconChoices:{name:string;label:string;Icon:typeof Folder}[]=[
{name:"Folder",label:"資料夾",Icon:Folder},{name:"BookOpen",label:"書本",Icon:BookOpen},{name:"FileText",label:"文件",Icon:FileText},{name:"FileSpreadsheet",label:"試算表",Icon:FileSpreadsheet},{name:"Bell",label:"鈴鐺",Icon:Bell},{name:"Bookmark",label:"書籤",Icon:Bookmark},{name:"Users",label:"多人",Icon:Users},{name:"Activity",label:"脈搏",Icon:Activity},{name:"Settings",label:"齒輪",Icon:Settings},{name:"LayoutDashboard",label:"總覽",Icon:LayoutDashboard},{name:"Calendar",label:"日曆",Icon:Calendar},{name:"MessageSquare",label:"訊息",Icon:MessageSquare},{name:"Star",label:"星星",Icon:Star},{name:"Heart",label:"愛心",Icon:Heart},{name:"ClipboardList",label:"清單",Icon:ClipboardList},{name:"BarChart3",label:"長條圖",Icon:BarChart3},{name:"TrendingUp",label:"成長",Icon:TrendingUp},{name:"Image",label:"圖片",Icon:ImageIcon},{name:"Target",label:"目標",Icon:Target},{name:"Award",label:"獎章",Icon:Award},{name:"CircleHelp",label:"問號",Icon:CircleHelp}];
const legacyIconFallback:Record<string,string>={Shield:"Award",UserCheck:"Users",BriefcaseBusiness:"Folder",Briefcase:"Folder",Clock:"Calendar",Phone:"MessageSquare",Mail:"MessageSquare",MapPin:"Target",DollarSign:"BarChart3",GraduationCap:"BookOpen",Presentation:"BarChart3",Link2:"Bookmark",CheckCircle2:"Target",Home:"LayoutDashboard"};
function IconPicker({value,onChange,compact}:{value:string;onChange:(name:string)=>void;compact?:boolean}){
  return <div className={compact?"icon-picker compact":"icon-picker"}>{iconChoices.map(({name,label,Icon})=><button type="button" key={name} title={label} aria-label={label} aria-pressed={value===name} className={value===name?"icon-cell selected":"icon-cell"} onClick={()=>onChange(name)}><Icon size={compact?16:20}/><span>{label}</span></button>)}</div>;
}
const builtinColumns:Record<string,string>={title:"標題",status:"狀態",department:"部門",updated_at:"最後更新",tags:"標籤",files:"檔案／連結"};
const defaultPageConfig:PageConfig={layout:"cards",columns:[],showSearch:true,allowCreate:true,allowEdit:true,allowDelete:true,content_format:"general"};
const contentFormatLabel=(f:string)=>f==="announcement"?"公告會議型":"一般";
function normalizePageConfig(raw:any,moduleKey?:string):PageConfig{const c=(raw&&typeof raw==="object")?raw:{};return{layout:["cards","table","steps"].includes(c.layout)?c.layout:"cards",columns:Array.isArray(c.columns)?c.columns.filter((x:any)=>typeof x==="string"):[],showSearch:c.showSearch!==false,allowCreate:c.allowCreate!==false,allowEdit:c.allowEdit!==false,allowDelete:c.allowDelete!==false,content_format:c.content_format==="announcement"?"announcement":c.content_format==="general"?"general":(moduleKey==="announcement"||moduleKey==="supervisor"?"announcement":"general")};}
function formatCustomValue(value:unknown):string{if(value===null||value===undefined||value==="")return "—";if(typeof value==="boolean")return value?"是":"否";if(typeof value==="object")return JSON.stringify(value);return String(value);}
const sourceOptions=[{value:"outlook",label:"Outlook"},{value:"teams",label:"Teams"},{value:"bx",label:"BX"},{value:"line",label:"Line"},{value:"other",label:"其他"}];
const sourceLabel=(item:Pick<Content,"source_type"|"source_other">)=>item.source_type==="other"?(item.source_other?.trim()||"其他"):(sourceOptions.find(o=>o.value===item.source_type)?.label??"");
// 公告會議型區域（內建公告/主管公告，或控制台把內容格式設為公告會議型的自訂區域）：不用內容積木，改用公告來源＋來源截圖。
let announcementModuleKeys=new Set<string>(["supervisor"]);
const isAnnouncementLike=(item:Pick<Content,"module">)=>announcementModuleKeys.has(item.module);
const statusLabel=(status:string)=>status==="ongoing"?"進行中":status==="upcoming"?"尚未開始":status==="expired"?"已過期":status;
const todayKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;};
// 公告會議型狀態自動判斷：結束日<=今天→已過期；沒設定開始日（無/待確認）或開始日在未來→尚未開始；開始日<=今天→進行中。
function autoStatus(startDate:string|null|undefined,endDate:string|null|undefined):string{const t=todayKey();if(endDate&&endDate<=t)return "expired";if(!startDate)return "upcoming";if(startDate<=t)return "ongoing";return "upcoming";}
const effectiveStatus=(item:Pick<Content,"module"|"status"|"start_date"|"end_date">)=>isAnnouncementLike(item)?(item.status==="expired"?"expired":autoStatus(item.start_date,item.end_date)):item.status;
const dateModeLabel=(mode:string|null|undefined,date:string|null|undefined)=>date??(mode==="tbd"?"待確認":"無");
function CollapsibleField({title,filled,openOverride,children}:{title:string;filled?:boolean;openOverride?:boolean;children:any}){
  return <details className="collapsible-field" open={(openOverride??filled)||undefined}><summary><span>{title}</span>{filled&&<span className="filled-tag">已填</span>}</summary><div className="collapsible-body">{children}</div></details>;
}
// 日期欄位：不用瀏覽器原生 type=date（深色畫面下日曆圖示幾乎看不到、打字要逐段點，使用者反映不能改也無法手打）。
// 改系統自己的日曆選單：點日曆按鈕開月曆選日期（含「今天」快速鍵、可清除），也可直接手打 2026/12/28。
const parseDateText=(raw:string):string|null=>{
  const t=raw.trim().replace(/[年月]/g,"/").replace(/日$/,"");
  const m=t.match(/^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/)||t.match(/^(\d{4})(\d{2})(\d{2})$/);
  if(!m)return null;
  const y=+m[1],mo=+m[2],d=+m[3];
  const dt=new Date(y,mo-1,d);
  if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;
  return `${y}-${String(mo).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
};
const dateToText=(v:string)=>v?v.replace(/-/g,"/"):"";
function DatePickerField({name,defaultValue,required,ariaLabel}:{name:string;defaultValue?:string|null;required?:boolean;ariaLabel?:string}){
  const initial=defaultValue&&parseDateText(defaultValue)?parseDateText(defaultValue)!:"";
  const [value,setValue]=useState(initial);
  const [text,setText]=useState(dateToText(initial));
  const [open,setOpen]=useState(false);
  const base=initial?new Date(initial+"T00:00:00"):new Date();
  const [viewYear,setViewYear]=useState(base.getFullYear());
  const [viewMonth,setViewMonth]=useState(base.getMonth());
  const wrapRef=useRef<HTMLSpanElement|null>(null);
  const inputRef=useRef<HTMLInputElement|null>(null);
  const invalid=text.trim()!==""&&!parseDateText(text);
  useEffect(()=>{inputRef.current?.setCustomValidity(invalid?"請輸入正確日期，例如 2026/12/28，或點右邊日曆選擇。":"");},[invalid]);
  useEffect(()=>{
    if(!open)return;
    const onDoc=(e:MouseEvent)=>{if(wrapRef.current&&!wrapRef.current.contains(e.target as Node))setOpen(false);};
    const onKey=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};
    document.addEventListener("mousedown",onDoc);document.addEventListener("keydown",onKey);
    return ()=>{document.removeEventListener("mousedown",onDoc);document.removeEventListener("keydown",onKey);};
  },[open]);
  const pick=(v:string)=>{setValue(v);setText(dateToText(v));setOpen(false);if(v){const d=new Date(v+"T00:00:00");setViewYear(d.getFullYear());setViewMonth(d.getMonth());}};
  const moveMonth=(delta:number)=>{const d=new Date(viewYear,viewMonth+delta,1);setViewYear(d.getFullYear());setViewMonth(d.getMonth());};
  const firstDay=new Date(viewYear,viewMonth,1).getDay();
  const daysInMonth=new Date(viewYear,viewMonth+1,0).getDate();
  const cells:(number|null)[]=[...Array(firstDay).fill(null),...Array.from({length:daysInMonth},(_,i)=>i+1)];
  const today=todayKey();
  return <span className="date-picker" ref={wrapRef}>
    <input type="hidden" name={name} value={invalid?"":value}/>
    <span className="date-picker-row">
      <input ref={inputRef} type="text" inputMode="numeric" autoComplete="off" aria-label={ariaLabel} placeholder="年/月/日，例如 2026/12/28" required={required} value={text}
        onChange={e=>{setText(e.target.value);const v=parseDateText(e.target.value);setValue(v??"");if(v){const d=new Date(v+"T00:00:00");setViewYear(d.getFullYear());setViewMonth(d.getMonth());}}}
        onBlur={()=>{const v=parseDateText(text);if(v)setText(dateToText(v));}}/>
      <button type="button" className="date-picker-btn" aria-label="開啟日曆選擇日期" title="開啟日曆選擇日期" onClick={e=>{e.preventDefault();setOpen(o=>!o);}}><Calendar size={17}/></button>
    </span>
    {invalid&&<span className="date-picker-error">日期格式不正確，請打 2026/12/28，或點日曆選擇。</span>}
    {open&&<span className="date-picker-pop" role="dialog" aria-label="日曆">
      <span className="date-picker-head">
        <button type="button" aria-label="上個月" onClick={e=>{e.preventDefault();moveMonth(-1);}}>‹</button>
        <strong>{viewYear} 年 {viewMonth+1} 月</strong>
        <button type="button" aria-label="下個月" onClick={e=>{e.preventDefault();moveMonth(1);}}>›</button>
      </span>
      <span className="date-picker-week">{["日","一","二","三","四","五","六"].map(w=><span key={w}>{w}</span>)}</span>
      <span className="date-picker-days">{cells.map((d,i)=>{
        if(!d)return <span key={i}/>;
        const v=`${viewYear}-${String(viewMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
        return <button type="button" key={i} className={(v===value?"selected ":"")+(v===today?"today":"")} onClick={e=>{e.preventDefault();pick(v);}}>{d}</button>;
      })}</span>
      <span className="date-picker-foot">
        <button type="button" onClick={e=>{e.preventDefault();pick(today);}}>今天</button>
        {!required&&<button type="button" onClick={e=>{e.preventDefault();pick("");}}>清除</button>}
        <button type="button" onClick={e=>{e.preventDefault();setOpen(false);}}>關閉</button>
      </span>
    </span>}
  </span>;
}
function AnnouncementDateField({label,name,editing,defaultMode}:{label:string;name:string;editing:Content|null;defaultMode:"date"|"none"}){
  const existingDate=name==="start_date"?editing?.start_date:editing?.end_date;
  const existingMode=name==="start_date"?editing?.start_date_mode:editing?.end_date_mode;
  const [mode,setMode]=useState<string>(existingDate?"date":(existingMode==="tbd"||existingMode==="none"?existingMode:(editing?"none":defaultMode)));
  return <div className="field-label">{label}<span className="date-field-row"><select name={name+"_mode"} aria-label={label+"方式"} value={mode} onChange={e=>setMode(e.target.value)}><option value="date">指定日期</option><option value="none">無</option><option value="tbd">待確認</option></select>{mode==="date"&&<DatePickerField name={name} ariaLabel={label} required defaultValue={existingDate??(editing?"":todayKey())}/>}</span>{name==="end_date"&&mode==="none"&&<span className="muted tiny">無結束日，表示這件事會一直持續。</span>}</div>;
}
function AnnouncementExtraFields({editing}:{editing:Content|null}){
  // 匯入網頁/影片連結已移到可拖曳排序的區塊裡，這裡只剩連結網址。
  return <CollapsibleField title="連結網址（貼 Google 試算表／表單或任何網址；沒有就留空）" filled={!!editing?.reference_url}><label>連結網址<input name="reference_url" type="url" placeholder="https://…" defaultValue={editing?.reference_url??""}/></label></CollapsibleField>;
}
type AttachmentKind="image"|"pdf"|"sheet"|"slides"|"doc"|"text"|"webpage"|"file";
function attachmentKind(file:Attachment):AttachmentKind{const ext=(file.name.split(".").pop()??"").toLowerCase();if(file.mime_type.startsWith("image/")||["png","jpg","jpeg","webp","gif"].includes(ext))return "image";if(file.mime_type==="application/pdf"||ext==="pdf")return "pdf";if(["xls","xlsx","csv"].includes(ext)||file.mime_type.includes("spreadsheet")||file.mime_type.includes("excel"))return "sheet";if(["ppt","pptx"].includes(ext)||file.mime_type.includes("presentation")||file.mime_type.includes("powerpoint"))return "slides";if(["doc","docx"].includes(ext)||file.mime_type.includes("word"))return "doc";if(file.mime_type==="text/html"||["html","htm"].includes(ext))return "webpage";if(["txt"].includes(ext))return "text";return "file";}
const attachmentKindLabel:Record<AttachmentKind,string>={image:"圖片",pdf:"PDF",sheet:"試算表",slides:"簡報",doc:"文件",text:"文字檔",webpage:"網頁",file:"檔案"};
function AttachmentKindIcon({file,size=15}:{file:Attachment;size?:number}){const kind=attachmentKind(file);if(kind==="image")return <ImageIcon size={size}/>;if(kind==="sheet")return <FileSpreadsheet size={size}/>;if(kind==="slides")return <Presentation size={size}/>;if(kind==="webpage")return <Link2 size={size}/>;if(kind==="pdf"||kind==="doc"||kind==="text")return <FileText size={size}/>;return <FileIcon size={size}/>;}
const formatFileSize=(bytes:number)=>bytes>=1024*1024?(bytes/1024/1024).toFixed(1)+" MB":Math.max(1,Math.round(bytes/1024))+" KB";
const friendlyStorageError=(message:string)=>/bucket|not found|does not exist/i.test(message)?"附件儲存空間還沒初始化，檔案暫時不能上傳。請主管到「個人設定」按「初始化附件儲存空間」，完成後再上傳一次。":(/[\u4e00-\u9fff]/.test(message)?message:"檔案上傳沒有成功，請確認網路後再試一次；如果還是不行，請把畫面截圖給管理員。");

const moduleLabels:Record<string,string>={onboarding:"新人教學",sop:"同仁工作 SOP",announcement:"公告與會議紀錄",links:"常用檔案/連結區"};
const deptLabels:Record<string,string>={dept_1:"業務一部",dept_2:"業務二部",dept_6:"業務六部",dept_k:"K區"};
const roleLabels:Record<string,string>={director:"處長",manager:"經理",business:"業務",sdr:"SDR"};
async function functionErrorText(error:any,data:any){if(data?.error)return errorText({message:String(data.error)});const ctx=error?.context;if(ctx&&typeof ctx.json==="function"){try{const body=await ctx.clone().json();if(body?.error)return errorText({message:String(body.error)});}catch{}}return errorText(error);}
const errorText=(e:unknown)=>{const raw=e instanceof Error?e.message:(e&&typeof e==="object"&&"message"in e?String((e as any).message):"");if(!raw)return "發生未預期錯誤，請重新整理後再試一次。";if(/[\u4e00-\u9fff]/.test(raw))return raw;if(/bucket|not found|does not exist/i.test(raw))return friendlyStorageError(raw);if(/duplicate|already exists|unique/i.test(raw))return "這筆資料已經存在，不能重複建立。";if(/permission|row-level security|not authorized|forbidden/i.test(raw))return "你的帳號沒有權限做這個操作，請聯絡主管。";if(/network|fetch|failed to fetch|timeout/i.test(raw))return "網路連線不穩定，請確認網路後再試一次。";if(/invalid login|invalid credentials/i.test(raw))return "帳號或密碼錯誤。";if(/payload too large|exceeded.*size|too large/i.test(raw))return "檔案太大了，單檔上限 10 MB，請換小一點的檔案。";if(/mime|content type|invalid.*type/i.test(raw))return "這個檔案格式不支援，請換圖片、PDF、PPT、Word、Excel 或 HTML 網頁檔案。";return "操作沒有成功，請重新整理後再試一次；如果還是不行，請把畫面截圖給管理員。";};

const Req=()=><span className="required-mark">*（必填）</span>;
type AreaPerms=Record<string,{read:boolean;create:boolean;edit:boolean}>;
const defaultAreaPerms=():AreaPerms=>Object.fromEntries(allRoles.map(r=>{const mgr=r==="director"||r==="manager";return[r,{read:true,create:mgr,edit:mgr}];}));
function PermPicker({value,onChange,contentPerms}:{value:AreaPerms;onChange:(v:AreaPerms)=>void;contentPerms:boolean}){
  const rows:{key:"read"|"create"|"edit";label:string}[]=[{key:"read",label:"誰可以看"},...(contentPerms?[{key:"create" as const,label:"誰可以新增"},{key:"edit" as const,label:"誰可以編輯或刪除"}]:[])];
  return <div className="perm-picker"><span className="perm-title">權限設定</span><table><thead><tr><th></th>{allRoles.map(r=><th key={r}>{roleLabels[r]}</th>)}</tr></thead><tbody>
    {rows.map(row=><tr key={row.key}><td>{row.label}</td>{allRoles.map(role=>{const locked=row.key!=="read"&&(role==="director"||role==="manager");return <td key={role}><input type="checkbox" aria-label={`${row.label}-${roleLabels[role]}`} disabled={locked} checked={locked?true:value[role][row.key]} onChange={e=>onChange({...value,[role]:{...value[role],[row.key]:e.target.checked}})}/></td>;})}</tr>)}
  </tbody></table>{contentPerms&&<small className="muted">處長／經理固定可以新增與編輯刪除，避免把自己鎖在外面；業務／SDR 預設只能看，需要他們新增或編輯時主管再勾選，勾了也只能改自己部門的內容。</small>}</div>;
}
type AdjustDraft={areaType:"content"|"group";label:string;description:string;icon:string;parentId:string;visible:boolean;sortOrder:number;page:PageConfig;perms:AreaPerms};

export default function App(){
  const [session,setSession]=useState<Session|null>(null);
  const [user,setUser]=useState<User|null>(null);
  const [profile,setProfile]=useState<Profile|null>(null);
  const [loading,setLoading]=useState(true);
  const [tab,setTab]=useState<Tab>("dashboard");
  const [dark,setDark]=useState(false);
  const [fontScale,setFontScale]=useState(1);
  const [grid,setGrid]=useState("3x3");
  const [rows,setRows]=useState<Content[]>([]);
  const [accounts,setAccounts]=useState<Profile[]>([]);
  const [systemModules,setSystemModules]=useState<SystemModule[]>([]);
  const [menuItems,setMenuItems]=useState<MenuItem[]>([]);
  const [rolePermissions,setRolePermissions]=useState<RolePermission[]>([]);
  const [moduleIcon,setModuleIcon]=useState("Folder");
  const [localQuery,setLocalQuery]=useState("");
  const [expandedMenus,setExpandedMenus]=useState<Record<string,boolean>>({});
  const [areaType,setAreaType]=useState<"content"|"group">("content");
  const [moduleContentFormat,setModuleContentFormat]=useState<"general"|"announcement">("general");
  const [moduleLayout,setModuleLayout]=useState<PageConfig["layout"]>("cards");
  const [newAreaPerms,setNewAreaPerms]=useState<AreaPerms>(defaultAreaPerms);
  const [selectedAdjustId,setSelectedAdjustId]=useState("");
  const [consoleOpen,setConsoleOpen]=useState<"create"|"adjust"|"fields"|null>(null);
  const [adjustDraft,setAdjustDraft]=useState<AdjustDraft|null>(null);
  const [customFields,setCustomFields]=useState<CustomField[]>([]);
  const [fieldLabel,setFieldLabel]=useState("");
  const [fieldModuleId,setFieldModuleId]=useState("");
  const [fieldKey,setFieldKey]=useState("");
  const [fieldType,setFieldType]=useState<CustomField["field_type"]>("text");
  const [fieldOptions,setFieldOptions]=useState("");
  const [fieldRequired,setFieldRequired]=useState(false);
  const [editingFieldId,setEditingFieldId]=useState<string|null>(null);
  const [moduleTitle,setModuleTitle]=useState("");
  const [moduleParentId,setModuleParentId]=useState("");
  const [moduleSortOrder,setModuleSortOrder]=useState("");
  const [moduleDescription,setModuleDescription]=useState("");
  const [auditLogs,setAuditLogs]=useState<any[]>([]);
  const [bookmarkedIds,setBookmarkedIds]=useState<string[]>([]);
  const [cardPrefs,setCardPrefs]=useState<Record<string,CardPref>>({});
  const [readingItem,setReadingItem]=useState<Content|null>(null);
  const [showSummary,setShowSummary]=useState(false);
  const [summaryReady,setSummaryReady]=useState(false);
  const [query,setQuery]=useState("");
  const [areaQuery,setAreaQuery]=useState("");
  const [filterDepartment,setFilterDepartment]=useState("dept_k");
  const deptViewInitRef=useRef<string|null>(null);
  const [busy,setBusy]=useState(false);
  const [editingAccount,setEditingAccount]=useState<Profile|null>(null);
  const [resetAccount,setResetAccount]=useState<Profile|null>(null);
  const [storageSetupBusy,setStorageSetupBusy]=useState(false);
  const [storageReady,setStorageReady]=useState<boolean|null>(null);
  const [deleteModuleTarget,setDeleteModuleTarget]=useState<{module:SystemModule;contentCount:number;fieldCount:number;menuCount:number;childMenuCount:number}|null>(null);
  const [deleteModuleConfirmName,setDeleteModuleConfirmName]=useState("");
  const [notice,setNotice]=useState("");
  useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(""),6000);return ()=>clearTimeout(t);},[notice]);
  useEffect(()=>{scrollPageToTop();},[tab]);
  useEffect(()=>{if(readingItem){scrollPageToTop();requestAnimationFrame(()=>{document.querySelector(".reading-modal")?.scrollTo({top:0,left:0});});}},[readingItem?.id]);
  const [showForm,setShowForm]=useState(false);
  const [editing,setEditing]=useState<Content|null>(null);
  const [accountForm,setAccountForm]=useState(false);const [accountRole,setAccountRole]=useState("business");const [accountError,setAccountError]=useState("");
  const [showSupervisorForm,setShowSupervisorForm]=useState(false);
  const [mobileNav,setMobileNav]=useState(false);
  const [employees,setEmployees]=useState<Employee[]>([]);
  const [signatures,setSignatures]=useState<Record<string,Signer[]>>({});
  const [dragContent,setDragContent]=useState<Content|null>(null);
  const [dragOverMenuId,setDragOverMenuId]=useState<string|null>(null);
  const [dragMenu,setDragMenu]=useState<MenuItem|null>(null);
  const [dragMenuHint,setDragMenuHint]=useState<{id:string;mode:"before"|"after"|"inside"}|null>(null);
  const [dragRootHint,setDragRootHint]=useState(false);
  const [contacts,setContacts]=useState<DirectoryContact[]>([]);
  const [contactGroupFilter,setContactGroupFilter]=useState("");
  const [showContactForm,setShowContactForm]=useState(false);
  const [editingContact,setEditingContact]=useState<DirectoryContact|null>(null);
  const [contactPhotoPreview,setContactPhotoPreview]=useState<string|null>(null);
  const [contactPhotoRemoved,setContactPhotoRemoved]=useState(false);
  const [dragContact,setDragContact]=useState<DirectoryContact|null>(null);

  const isManager=profile?.role==="director"||profile?.role==="manager";
  const activeModule=tab!=="directory"&&tab!=="pricing"&&systemModules.some(m=>m.module_key===tab&&m.is_enabled)?tab:null;
  const moduleTitleByKey=(key:string)=>systemModules.find(m=>m.module_key===key)?.title??moduleLabels[key]??key;
  const permissionFor=(moduleKey:string)=>{if(isManager)return{can_read:true,can_create:true,can_update:true,can_delete:true};const row=rolePermissions.find(p=>p.module===moduleKey&&p.role===profile?.role);return row??{can_read:false,can_create:false,can_update:false,can_delete:false};};
  useEffect(()=>{document.documentElement.style.fontSize=`${16*fontScale}px`;return()=>{document.documentElement.style.fontSize="";};},[fontScale]);
  useEffect(()=>{setLocalQuery("");},[tab]);

  const loadProfile=useCallback(async(currentUser:User|null)=>{
    if(!currentUser){setProfile(null);return;}
    const {data,error}=await supabase.from("user_profiles").select("*").eq("auth_user_id",currentUser.id).maybeSingle();
    if(error) throw error;
    if(!data||data.deleted_at){setProfile(null);setNotice("此帳號尚未建立公司資料，請聯絡主管。");await supabase.auth.signOut();return;}if(data.status!=="active"){setProfile(null);setNotice("此帳號已停用，請聯絡主管。");await supabase.auth.signOut();return;}
    setProfile(data as Profile);if(deptViewInitRef.current!==data.id){deptViewInitRef.current=data.id;setFilterDepartment(data.department_id??"dept_k");}
    const {data:prefs}=await supabase.from("user_preferences").select("*").eq("user_id",data.id).maybeSingle();
    if(prefs){setDark(prefs.theme==="dark");setFontScale(Number(prefs.font_scale));setGrid(prefs.card_grid);}else{setDark(false);}
    const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
    if(prefs?.last_summary_date!==today)setShowSummary(true);
  },[]);

  useEffect(()=>{
    if(!isSupabaseConfigured){setLoading(false);return;}
    supabase.auth.getSession().then(async({data})=>{setSession(data.session);setUser(data.session?.user??null);try{await loadProfile(data.session?.user??null);}catch(e){setNotice(errorText(e));}finally{setLoading(false);}});
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>{setSession(next);setUser(next?.user??null);if(!next)setProfile(null);else queueMicrotask(()=>loadProfile(next.user).catch(e=>setNotice(errorText(e))));});
    return()=>subscription.unsubscribe();
  },[loadProfile]);

  const loadSystemModules=useCallback(async()=>{
    if(!profile)return;
    const [mods,menus,fields,perms]=await Promise.all([
      supabase.from("system_modules").select("*").order("sort_order").order("title"),
      supabase.from("system_menu_items").select("*").order("sort_order").order("label"),
      supabase.from("system_custom_fields").select("*").order("sort_order").order("label"),
      supabase.from("role_permissions").select("*"),
    ]);
    const err=mods.error||menus.error||fields.error||perms.error;
    if(err)throw err;
    setSystemModules((mods.data??[]) as SystemModule[]);
    setMenuItems((menus.data??[]) as MenuItem[]);
    setCustomFields((fields.data??[]) as CustomField[]);
    setRolePermissions((perms.data??[]) as RolePermission[]);
  },[profile]);
  useEffect(()=>{if(profile)loadSystemModules().catch(e=>setNotice(errorText(e)));},[profile,loadSystemModules]);
  // 目前所在支線：自動展開父層（必須放在所有提早 return 之前，否則登入前後 hook 數量不一致會整頁黑屏；seen 防選單階層循環）
  useEffect(()=>{const cur=menuItems.find(m=>m.route_key===tab);if(!cur)return;const ancestors:string[]=[];const seen=new Set<string>([cur.id]);let pid=cur.parent_id;while(pid&&!seen.has(pid)){seen.add(pid);ancestors.push(pid);pid=menuItems.find(m=>m.id===pid)?.parent_id??null;}if(ancestors.length)setExpandedMenus(prev=>{const next={...prev};let changed=false;ancestors.forEach(id=>{if(next[id]===false){next[id]=true;changed=true;}});return changed?next:prev;});},[tab,menuItems]);
  const menuParentOptions=(excludeId?:string)=>{
    const excluded=new Set<string>();
    if(excludeId){excluded.add(excludeId);const walk=(pid:string)=>menuItems.filter(m=>m.parent_id===pid).forEach(m=>{excluded.add(m.id);walk(m.id);});walk(excludeId);}
    const out:{id:string;label:string}[]=[];
    const walk=(parentId:string|null,depth:number)=>{menuItems.filter(m=>(m.parent_id??null)===parentId&&!excluded.has(m.id)).sort((a,b)=>a.sort_order-b.sort_order||a.label.localeCompare(b.label)).forEach(m=>{out.push({id:m.id,label:`${"　".repeat(depth)}${depth?"└ ":""}${m.label}`});walk(m.id,depth+1);});};
    walk(null,0);return out;
  };
  const createSystemModule=async(e:FormEvent)=>{
    e.preventDefault();if(!isManager)return;
    if(!allRoles.some(r=>newAreaPerms[r].read)){setNotice("權限設定裡「誰可以看」至少要勾一個，不然建好沒人看得到。");return;}
    const taken=new Set([...Object.keys(builtinRoutes),...systemModules.map(m=>m.module_key),...menuItems.map(m=>m.route_key)]);
    const key=uniqueModuleKey(moduleTitle,taken);
    setBusy(true);let createdId:string|null=null;
    try{
      const parentId=moduleParentId||null;
      if(areaType==="group"){
        const menuSortOrder=moduleSortOrder.trim()===""?Math.max(0,...menuItems.filter(m=>(m.parent_id??null)===parentId).map(m=>m.sort_order))+10:Number(moduleSortOrder);
        const {data:groupData,error:groupError}=await supabase.from("system_menu_items").insert({label:moduleTitle.trim(),route_key:key,module_id:null,parent_id:parentId,icon:moduleIcon,sort_order:menuSortOrder,visibility_roles:allRoles.filter(r=>newAreaPerms[r].read)}).select("*").single();
        if(groupError)throw groupError;
        const parentLabel=parentId?menuItems.find(m=>m.id===parentId)?.label:"";
        if(parentId)setExpandedMenus(prev=>({...prev,[parentId]:true}));
        setModuleTitle("");setModuleDescription("");setModuleIcon("Folder");setModuleParentId("");setModuleSortOrder("");setModuleContentFormat("general");setModuleLayout("cards");setNewAreaPerms(defaultAreaPerms());
        await loadSystemModules();setSelectedAdjustId(groupData.id);
        setNotice(parentLabel?`群組標題「${moduleTitle.trim()}」已建立，放在「${parentLabel}」底下。之後新增區域時在「放在哪裡」選它，就能把支線收進來。`:`群組標題「${moduleTitle.trim()}」已建立，出現在左邊。之後新增區域時在「放在哪裡」選它，就能把支線收進來。`);
        return;
      }
      const menuSortOrder=moduleSortOrder.trim()===""?Math.max(0,...menuItems.filter(m=>(m.parent_id??null)===parentId).map(m=>m.sort_order))+10:Number(moduleSortOrder);
      const sortOrder=menuSortOrder;
      const {data,error}=await supabase.from("system_modules").insert({module_key:key,title:moduleTitle.trim(),description:moduleDescription.trim(),icon:moduleIcon,sort_order:sortOrder,page_config:{...defaultPageConfig,layout:moduleLayout,content_format:moduleContentFormat},created_by:profile?.id,updated_by:profile?.id}).select("*").single();
      if(error)throw error;createdId=data.id;
      const {data:menuData,error:menuError}=await supabase.from("system_menu_items").insert({label:data.title,route_key:key,module_id:data.id,parent_id:parentId,icon:moduleIcon,sort_order:menuSortOrder,visibility_roles:allRoles.filter(r=>newAreaPerms[r].read)}).select("*").single();
      if(menuError)throw menuError;
      const perms=allRoles.map(role=>{const mgr=role==="director"||role==="manager";return{role,module:key,can_read:newAreaPerms[role].read,can_create:mgr?true:newAreaPerms[role].create,can_update:mgr?true:newAreaPerms[role].edit,can_delete:mgr?true:newAreaPerms[role].edit};});
      const {error:permError}=await supabase.from("role_permissions").insert(perms);
      if(permError)throw permError;
      const parentLabel=parentId?menuItems.find(m=>m.id===parentId)?.label:"";
      if(parentId)setExpandedMenus(prev=>({...prev,[parentId]:true}));
      setModuleTitle("");setModuleDescription("");setModuleIcon("Folder");setModuleParentId("");setModuleSortOrder("");setModuleContentFormat("general");setModuleLayout("cards");setNewAreaPerms(defaultAreaPerms());
      await loadSystemModules();setSelectedAdjustId(menuData.id);
      setNotice(parentLabel?`區域「${data.title}」已建立，已放在「${parentLabel}」底下成為支線，點左邊「${parentLabel}」旁的箭頭展開就能看到，可立即新增內容。`:`區域「${data.title}」已建立，已加入左邊，可立即新增內容。`);
    }catch(err){
      if(createdId)await supabase.from("system_modules").delete().eq("id",createdId);
      setNotice(errorText(err));
    }finally{setBusy(false);}
  };
  const activeModuleObj=systemModules.find(m=>m.module_key===activeModule);
  announcementModuleKeys=new Set<string>(["supervisor",...systemModules.filter(m=>normalizePageConfig(m.page_config,m.module_key).content_format==="announcement").map(m=>m.module_key)]);
  const activePageConfig=normalizePageConfig(activeModuleObj?.page_config,activeModule??undefined);
  const activeIsAnnouncement=activePageConfig.content_format==="announcement";
  const adjustItem=menuItems.find(m=>m.id===selectedAdjustId);
  const adjustOrphanModule=selectedAdjustId.startsWith("orphan:")?systemModules.find(m=>m.id===selectedAdjustId.slice(7)):undefined;
  const adjustModule=adjustItem?.module_id?systemModules.find(m=>m.id===adjustItem.module_id):adjustOrphanModule;
  const adjustIsBuiltinPage=!!adjustItem&&!!builtinRoutes[adjustItem.route_key]&&!adjustModule;
  const adjustIsGroup=!!adjustItem&&!adjustModule&&!adjustIsBuiltinPage;
  const adjustIsCore=!!adjustModule&&(adjustModule.is_system||coreModuleKeys.includes(adjustModule.module_key));
  const configModule=(fieldModuleId?systemModules.find(m=>m.id===fieldModuleId):undefined)??adjustModule??systemModules.find(m=>m.is_enabled)??systemModules[0];
  const configModuleId=configModule?.id??null;
  const configFields=customFields.filter(f=>f.module_id===configModuleId);
  const buildAdjustDraft=():AdjustDraft|null=>{
    if(!adjustItem&&!adjustOrphanModule)return null;
    const mod=adjustModule;
    const perms:AreaPerms=Object.fromEntries(allRoles.map(role=>{
      const row=mod?rolePermissions.find(x=>x.module===mod.module_key&&x.role===role):undefined;
      const mgr=role==="director"||role==="manager";
      return[role,{read:adjustItem?adjustItem.visibility_roles.includes(role):(row?.can_read??true),create:mgr?true:(row?.can_create??true),edit:mgr?true:((row?.can_update??true)&&(row?.can_delete??true))}];
    }));
    return{areaType:mod?"content":"group",label:adjustItem?.label??mod?.title??"",description:mod?.description??"",icon:adjustItem?.icon??mod?.icon??"Folder",parentId:adjustItem?.parent_id??"",visible:adjustItem?adjustItem.is_enabled:(mod?.is_enabled??true),sortOrder:adjustItem?.sort_order??mod?.sort_order??0,page:normalizePageConfig(mod?.page_config,mod?.module_key),perms};
  };
  useEffect(()=>{setAdjustDraft(buildAdjustDraft());},[selectedAdjustId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(()=>{if(!selectedAdjustId&&menuItems.length)setSelectedAdjustId(menuItems.find(m=>!m.parent_id)?.id??menuItems[0].id);},[menuItems,selectedAdjustId]);
  const saveAdjust=async()=>{
    if(!adjustDraft||(!adjustItem&&!adjustOrphanModule))return;
    const name=adjustDraft.label.trim();
    if(!name){setNotice("區域名稱不能空白。");return;}
    if(!allRoles.some(r=>adjustDraft.perms[r].read)){setNotice("權限設定裡「誰可以看」至少要勾一個，全部取消就沒人看得到了。");return;}
    if(adjustItem&&adjustDraft.parentId&&(adjustDraft.parentId===adjustItem.id||menuDescendants(adjustItem.id).includes(adjustDraft.parentId))){setNotice("不能放在自己或自己下面的支線底下。");return;}
    if(adjustItem&&!adjustDraft.visible&&adjustItem.route_key==="system"&&adjustItem.is_enabled&&!confirm("隱藏「系統控制台」後，左邊就點不進來了（要用網址或請管理員處理）。確定要隱藏嗎？"))return;
    const canConvert=!!adjustItem&&!adjustIsBuiltinPage&&!adjustIsCore;
    const convertingToGroup=canConvert&&!!adjustModule&&adjustDraft.areaType==="group";
    const convertingToContent=canConvert&&!adjustModule&&adjustDraft.areaType==="content";
    if(convertingToGroup&&adjustModule){
      const {count,error:countError}=await supabase.from("content_items").select("id",{count:"exact",head:true}).eq("module",adjustModule.module_key);
      if(countError){setNotice(errorText(countError));return;}
      if((count??0)>0&&!confirm(`「${name}」裡面還有 ${count} 筆內容。改成只是群組標題後，這些內容會保留但不會顯示，支線不受影響；之後在這裡改回「放內容的區域」，內容還在。確定要改嗎？`))return;
    }
    setBusy(true);
    try{
      let convertedModuleId:string|null|undefined=undefined;
      if(convertingToContent&&adjustItem){
        const existing=systemModules.find(m=>m.module_key===adjustItem.route_key);
        if(existing){
          const {error}=await supabase.from("system_modules").update({title:name,description:adjustDraft.description.trim(),icon:adjustDraft.icon,is_enabled:adjustDraft.visible,sort_order:adjustDraft.sortOrder,page_config:adjustDraft.page,updated_by:profile?.id}).eq("id",existing.id);
          if(error)throw error;
          convertedModuleId=existing.id;
          const rows=allRoles.map(role=>{const mgr=role==="director"||role==="manager";return{role,module:existing.module_key,can_read:adjustDraft.perms[role].read,can_create:mgr?true:adjustDraft.perms[role].create,can_update:mgr?true:adjustDraft.perms[role].edit,can_delete:mgr?true:adjustDraft.perms[role].edit};});
          const {error:permError}=await supabase.from("role_permissions").upsert(rows,{onConflict:"role,module"});
          if(permError)throw permError;
        }else{
          const {data,error}=await supabase.from("system_modules").insert({module_key:adjustItem.route_key,title:name,description:adjustDraft.description.trim(),icon:adjustDraft.icon,sort_order:adjustDraft.sortOrder,page_config:adjustDraft.page,created_by:profile?.id,updated_by:profile?.id}).select("*").single();
          if(error)throw error;
          convertedModuleId=data.id;
          const rows=allRoles.map(role=>{const mgr=role==="director"||role==="manager";return{role,module:adjustItem.route_key,can_read:adjustDraft.perms[role].read,can_create:mgr?true:adjustDraft.perms[role].create,can_update:mgr?true:adjustDraft.perms[role].edit,can_delete:mgr?true:adjustDraft.perms[role].edit};});
          const {error:permError}=await supabase.from("role_permissions").insert(rows);
          if(permError)throw permError;
        }
      }
      if(convertingToGroup)convertedModuleId=null;
      if(adjustItem){
        const {error}=await supabase.from("system_menu_items").update({label:name,icon:adjustDraft.icon,parent_id:adjustIsBuiltinPage?null:(adjustDraft.parentId||null),is_enabled:adjustDraft.visible,sort_order:adjustDraft.sortOrder,visibility_roles:allRoles.filter(r=>adjustDraft.perms[r].read),...(convertedModuleId!==undefined?{module_id:convertedModuleId}:{})}).eq("id",adjustItem.id);
        if(error)throw error;
      }
      if(convertingToGroup&&adjustModule){
        const {error}=await supabase.from("system_modules").update({title:name,icon:adjustDraft.icon,is_enabled:false,sort_order:adjustDraft.sortOrder,updated_by:profile?.id}).eq("id",adjustModule.id);
        if(error)throw error;
      }
      if(adjustModule&&!convertingToGroup){
        const {error}=await supabase.from("system_modules").update({title:name,description:adjustDraft.description.trim(),icon:adjustDraft.icon,is_enabled:adjustDraft.visible,sort_order:adjustDraft.sortOrder,page_config:adjustDraft.page,updated_by:profile?.id}).eq("id",adjustModule.id);
        if(error)throw error;
        const rows=allRoles.map(role=>{const mgr=role==="director"||role==="manager";return{role,module:adjustModule.module_key,can_read:adjustDraft.perms[role].read,can_create:mgr?true:adjustDraft.perms[role].create,can_update:mgr?true:adjustDraft.perms[role].edit,can_delete:mgr?true:adjustDraft.perms[role].edit};});
        const {error:permError}=await supabase.from("role_permissions").upsert(rows,{onConflict:"role,module"});
        if(permError)throw permError;
      }
      if(adjustDraft.parentId)setExpandedMenus(prev=>({...prev,[adjustDraft.parentId]:true}));
      await loadSystemModules();
      setNotice(convertingToContent?`「${name}」已改成放內容的區域，點左邊就能進去放資料，支線都還在。`:convertingToGroup?`「${name}」已改成只是群組標題，內容保留但不顯示，支線都還在；改回放內容的區域就看得到。`:`「${name}」的修改已送出並生效。`);
    }catch(err){setNotice(errorText(err));}finally{setBusy(false);}
  };
  const activeFields=customFields.filter(f=>f.module_id===activeModuleObj?.id&&f.is_enabled);
  const customFieldLabels=Object.fromEntries(customFields.flatMap(f=>{const mk=systemModules.find(m=>m.id===f.module_id)?.module_key;return mk?[[`${mk}:${f.field_key}`,f.label] as [string,string]]:[];})) as Record<string,string>;
  async function saveCustomField(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!isManager||!configModuleId)return;
    const key=fieldKey.trim().toLowerCase().replace(/[^a-z0-9_]+/g,"_").replace(/^_+|_+$/g,"");
    if(!/^[a-z][a-z0-9_]{1,47}$/.test(key)){setNotice("欄位代碼需以英文字母開頭，只能使用英數字與底線，至少 2 碼。");return;}
    if(configFields.some(f=>f.field_key===key&&f.id!==editingFieldId)){setNotice("此模組已存在相同欄位代碼。");return;}
    const options=fieldType==="select"?fieldOptions.split("\n").map(x=>x.trim()).filter(Boolean):[];
    if(fieldType==="select"&&!options.length){setNotice("選項欄位至少需要一個選項。");return;}
    setBusy(true);
    const payload={module_id:configModuleId,field_key:key,label:fieldLabel.trim(),field_type:fieldType,options,is_required:fieldRequired,sort_order:editingFieldId?(configFields.find(f=>f.id===editingFieldId)?.sort_order??100):(configFields.length+1)*10,is_enabled:true};
    const result=editingFieldId?await supabase.from("system_custom_fields").update(payload).eq("id",editingFieldId):await supabase.from("system_custom_fields").insert(payload);
    if(result.error)setNotice(errorText(result.error));else{setNotice(editingFieldId?"自訂欄位已更新。":"自訂欄位已建立。");setEditingFieldId(null);setFieldLabel("");setFieldKey("");setFieldOptions("");setFieldRequired(false);setFieldType("text");await loadSystemModules();}
    setBusy(false);
  }
  async function updateCustomField(id:string,patch:Partial<CustomField>){
    const {error}=await supabase.from("system_custom_fields").update(patch).eq("id",id);
    if(error)setNotice(errorText(error));else await loadSystemModules();
  }
  async function deleteCustomField(field:CustomField){
    if(!confirm("確定刪除此欄位設定？既有內容資料中的欄位值會保留，但不再顯示。"))return;
    const {error}=await supabase.from("system_custom_fields").delete().eq("id",field.id);
    if(error)setNotice(errorText(error));else{setNotice("欄位設定已刪除，既有資料值保留。");await loadSystemModules();}
  }
  const updateModule=async(id:string,patch:Partial<SystemModule>):Promise<boolean>=>{const {error}=await supabase.from("system_modules").update({...patch,updated_by:profile?.id}).eq("id",id);if(error){setNotice(errorText(error));return false;}await loadSystemModules();return true;};
  const menuDescendants=(id:string):string[]=>{const out:string[]=[];const walk=(pid:string)=>{menuItems.filter(m=>m.parent_id===pid).forEach(m=>{out.push(m.id);walk(m.id);});};walk(id);return out;};
  const sortedMenuSiblings=(parentId:string|null)=>menuItems.filter(m=>(m.parent_id??null)===parentId).sort((a,b)=>a.sort_order-b.sort_order||a.label.localeCompare(b.label));
  const updateMenuItem=async(id:string,patch:Partial<MenuItem>):Promise<boolean>=>{const {error}=await supabase.from("system_menu_items").update(patch).eq("id",id);if(error){setNotice(errorText(error));return false;}await loadSystemModules();return true;};
  const renameArea=async(item:MenuItem,label:string)=>{
    const name=label.trim();if(!name||name===item.label){await loadSystemModules();return;}
    if(await updateMenuItem(item.id,{label:name})){
      const mod=item.module_id?systemModules.find(m=>m.id===item.module_id):undefined;
      if(mod&&mod.title!==name)await updateModule(mod.id,{title:name});
      setNotice(`左邊名稱已改為「${name}」。`);
    }
  };
  const changeAreaIcon=async(item:MenuItem,icon:string)=>{
    if(await updateMenuItem(item.id,{icon})){
      const mod=item.module_id?systemModules.find(m=>m.id===item.module_id):undefined;
      if(mod&&mod.icon!==icon)await updateModule(mod.id,{icon});
    }
  };
  const toggleAreaVisible=async(item:MenuItem,visible:boolean)=>{
    if(!visible&&item.route_key==="system"&&!confirm("隱藏「系統控制台」後，左邊就點不進來了（要用網址或請管理員處理）。確定要隱藏嗎？")){await loadSystemModules();return;}
    if(await updateMenuItem(item.id,{is_enabled:visible})){
      const mod=item.module_id?systemModules.find(m=>m.id===item.module_id):undefined;
      if(mod&&mod.is_enabled!==visible)await updateModule(mod.id,{is_enabled:visible});
      setNotice(visible?`「${item.label}」已顯示在左邊。`:`「${item.label}」已隱藏，資料都還在，勾回來就恢復。`);
    }
  };
  const toggleAreaRole=async(item:MenuItem,role:string,checked:boolean)=>{
    const roles=checked?[...new Set([...item.visibility_roles,role])]:item.visibility_roles.filter(r=>r!==role);
    if(!roles.length){setNotice("至少要留一個看得到的人，全部取消就沒人看得到了。");await loadSystemModules();return;}
    await updateMenuItem(item.id,{visibility_roles:roles});
  };
  const moveAreaParent=async(item:MenuItem,parentId:string)=>{
    const pid=parentId||null;
    if(pid&&(pid===item.id||menuDescendants(item.id).includes(pid))){setNotice("不能放在自己或自己下面的支線底下。");await loadSystemModules();return;}
    const sortOrder=Math.max(0,...menuItems.filter(m=>(m.parent_id??null)===pid&&m.id!==item.id).map(m=>m.sort_order))+10;
    if(await updateMenuItem(item.id,{parent_id:pid,sort_order:sortOrder})){
      if(pid)setExpandedMenus(prev=>({...prev,[pid]:true}));
      setNotice(pid?`「${item.label}」已搬到「${menuItems.find(m=>m.id===pid)?.label}」底下成為支線。`:`「${item.label}」已搬回最上層，左邊直接顯示。`);
    }
  };
  const deleteGroupTitle=async(item:MenuItem)=>{
    const children=menuItems.filter(m=>m.parent_id===item.id);
    if(children.length){
      if(!confirm(`「${item.label}」底下還有 ${children.length} 個支線。刪除標題時，支線會搬到「${item.parent_id?menuItems.find(m=>m.id===item.parent_id)?.label??"上一層":"最上層"}」，內容不會被刪。確定要刪除這個群組標題嗎？`))return;
    }else if(!confirm(`確定刪除群組標題「${item.label}」？它自己沒有內容，刪除後左邊就少這一行。`))return;
    setBusy(true);
    try{
      for(const child of children){
        const {error}=await supabase.from("system_menu_items").update({parent_id:item.parent_id??null}).eq("id",child.id);
        if(error)throw error;
      }
      const {error}=await supabase.from("system_menu_items").delete().eq("id",item.id);
      if(error)throw error;
      setNotice(children.length?`群組標題「${item.label}」已刪除，${children.length} 個支線已搬到上一層，內容都還在。`:`群組標題「${item.label}」已刪除。`);
      await loadSystemModules();
    }catch(err){setNotice(errorText(err));}finally{setBusy(false);}
  };
  const restoreOrphanModule=async(m:SystemModule)=>{
    const sortOrder=Math.max(0,...menuItems.filter(x=>!x.parent_id).map(x=>x.sort_order))+10;
    const {error}=await supabase.from("system_menu_items").insert({label:m.title,route_key:m.module_key,module_id:m.id,parent_id:null,icon:m.icon,sort_order:sortOrder,visibility_roles:[...allRoles]});
    if(error){setNotice(errorText(error));return;}
    setNotice(`「${m.title}」已加回左邊最上層。`);await loadSystemModules();
  };
  const openDeleteModule=async(m:SystemModule)=>{
    if(m.is_system||coreModuleKeys.includes(m.module_key)){setNotice(`「${m.title}」是系統內建區域，不能刪除，只能隱藏（在「調整區域」取消勾選「顯示在左邊」）。`);return;}
    const {count,error}=await supabase.from("content_items").select("id",{count:"exact",head:true}).eq("module",m.module_key);
    if(error){setNotice(errorText(error));return;}
    const ownMenuIds=menuItems.filter(x=>x.module_id===m.id).map(x=>x.id);
    const childMenuCount=ownMenuIds.reduce((sum,id)=>sum+menuDescendants(id).length,0);
    setDeleteModuleConfirmName("");
    setDeleteModuleTarget({module:m,contentCount:count??0,fieldCount:customFields.filter(f=>f.module_id===m.id).length,menuCount:ownMenuIds.length,childMenuCount});
  };
  const confirmDeleteModule=async()=>{
    if(!deleteModuleTarget||deleteModuleConfirmName.trim()!==deleteModuleTarget.module.title)return;
    setBusy(true);
    const {data,error}=await supabase.rpc("delete_system_module",{p_module_id:deleteModuleTarget.module.id});
    setBusy(false);
    if(error){setNotice(errorText(error));return;}
    const title=deleteModuleTarget.module.title;
    setDeleteModuleTarget(null);setDeleteModuleConfirmName("");
    if(tab===deleteModuleTarget.module.module_key)setTab("dashboard");
    if(adjustModule?.id===deleteModuleTarget.module.id){setSelectedAdjustId("");setAdjustDraft(null);}
    await loadSystemModules();
    setNotice(`「${title}」已永久刪除，裡面 ${data?.deleted_content_count??0} 筆內容也一併刪除了，操作紀錄有留底。`);
  };
  const moveMenuItem=async(item:MenuItem,direction:number)=>{
    const siblings=sortedMenuSiblings(item.parent_id??null);
    const index=siblings.findIndex(m=>m.id===item.id);const target=index+direction;
    if(target<0||target>=siblings.length)return;
    const other=siblings[target];
    if(item.sort_order===other.sort_order){
      const reordered=[...siblings];[reordered[index],reordered[target]]=[reordered[target],reordered[index]];
      for(let i=0;i<reordered.length;i++){const {error}=await supabase.from("system_menu_items").update({sort_order:(i+1)*10}).eq("id",reordered[i].id);if(error){setNotice(errorText(error));return;}}
    }else{
      const first=await supabase.from("system_menu_items").update({sort_order:other.sort_order}).eq("id",item.id);
      if(first.error){setNotice(errorText(first.error));return;}
      const second=await supabase.from("system_menu_items").update({sort_order:item.sort_order}).eq("id",other.id);
      if(second.error){setNotice(errorText(second.error));return;}
    }
    await loadSystemModules();
  };
  const loadContent=useCallback(async()=>{
    if(!profile)return;
    if(tab==="favorites"){if(!bookmarkedIds.length){setRows([]);return;}const {data,error}=await supabase.from("content_items").select("*").in("id",bookmarkedIds).order("updated_at",{ascending:false});if(error)throw error;setRows((data??[]) as Content[]);setSummaryReady(true);return;}
    if(tab==="supervisor"){
      const {data,error}=await supabase.from("supervisor_announcements").select("*").order("created_at",{ascending:false});
      if(error)throw error;setRows((data??[]).map((x:any)=>({...x,module:"supervisor",status:x.status??"ongoing",is_pinned:!!x.is_pinned,blocks:x.blocks??[],custom_data:x.custom_data??{},source_screenshots:x.source_screenshots??[],video_links:normalizeVideoLinks(x.video_links)})) as Content[]);setSummaryReady(true);return;
    }
    let req=supabase.from("content_items").select("*").order("is_pinned",{ascending:false}).order("sort_order",{ascending:true}).order("updated_at",{ascending:false});
    if(activeModule)req=req.eq("module",activeModule);
    const {data,error}=await req;
    if(error)throw error;setRows((data??[]) as Content[]);setSummaryReady(true);
  },[profile,tab,activeModule,bookmarkedIds]);

  const loadBookmarks=useCallback(async()=>{
    if(!profile)return;const {data,error}=await supabase.from("user_bookmarks").select("content_id").eq("user_id",profile.id);if(error)throw error;setBookmarkedIds((data??[]).map(x=>x.content_id));
  },[profile]);

  const loadAuditLogs=useCallback(async()=>{
    if(!isManager)return;const {data,error}=await supabase.from("audit_logs").select("*").order("changed_at",{ascending:false}).limit(100);if(error)throw error;setAuditLogs(data??[]);
  },[isManager]);

  const loadAccounts=useCallback(async()=>{
    if(!isManager)return;
    const {data,error}=await supabase.from("user_profiles").select("*").is("deleted_at",null).order("created_at",{ascending:false});
    if(error)throw error;setAccounts((data??[]) as Profile[]);
  },[isManager]);

  useEffect(()=>{if(profile&&(activeModule||tab==="dashboard"||tab==="supervisor"||tab==="favorites"))loadContent().catch(e=>setNotice(errorText(e)));},[profile,tab,activeModule,loadContent]);
  useEffect(()=>{setAreaQuery("");},[tab]);
  useEffect(()=>{if(profile&&tab==="accounts")loadAccounts().catch(e=>setNotice(errorText(e)));},[profile,tab,loadAccounts]);
  useEffect(()=>{if(profile&&tab==="audit")loadAuditLogs().catch(e=>setNotice(errorText(e)));},[profile,tab,loadAuditLogs]);
  const loadContacts=useCallback(async()=>{const {data,error}=await supabase.from("directory_contacts").select("*").order("sort_order").order("created_at");if(error)throw error;setContacts((data??[]) as DirectoryContact[]);},[]);
  useEffect(()=>{if(profile&&tab==="directory")loadContacts().catch(e=>setNotice(errorText(e)));},[profile,tab,loadContacts]);
  useEffect(()=>{if(profile)loadBookmarks().catch(e=>setNotice(errorText(e)));},[profile,loadBookmarks]);
  useEffect(()=>{if(!profile)return;supabase.rpc("list_signable_employees").then(({data,error})=>{if(!error)setEmployees((data??[]) as Employee[]);});},[profile]);
  const loadSignatures=useCallback(async(items:Content[])=>{
    const contentIds=items.filter(i=>i.module!=="supervisor").map(i=>i.id);
    const supervisorIds=items.filter(i=>i.module==="supervisor").map(i=>i.id);
    const next:Record<string,Signer[]>={};
    items.forEach(i=>{next[signerKey(i)]=[];});
    if(contentIds.length){const {data,error}=await supabase.from("content_signatures").select("*").in("content_id",contentIds).order("created_at");if(!error)(data??[]).forEach((x:any)=>{next["content:"+x.content_id]=[...(next["content:"+x.content_id]??[]),x as Signer];});}
    if(supervisorIds.length&&isManager){const {data,error}=await supabase.from("supervisor_signatures").select("*").in("content_id",supervisorIds).order("created_at");if(!error)(data??[]).forEach((x:any)=>{next["supervisor:"+x.content_id]=[...(next["supervisor:"+x.content_id]??[]),x as Signer];});}
    setSignatures(prev=>({...prev,...next}));
  },[isManager]);
  useEffect(()=>{if(profile&&rows.length)loadSignatures(rows).catch(()=>undefined);},[profile,rows,loadSignatures]);
  const signContent=async(item:Content)=>{
    const {data,error}=await supabase.rpc("sign_content",{p_kind:item.module==="supervisor"?"supervisor":"content",p_content_id:item.id});
    if(error){setNotice(errorText(error));return;}
    setSignatures(prev=>{const key=signerKey(item);return{...prev,[key]:(prev[key]??[]).map(x=>x.profile_id===profile?.id?{...x,signed_at:data as string}:x)};});
    setNotice("已簽到確認，主管看得到你已確認。");
  };
  const parseSignerIds=(fd:FormData):string[]=>{try{const v=JSON.parse(String(fd.get("signer_ids")??"[]"));return Array.isArray(v)?v.filter(x=>typeof x==="string"):[];}catch{return[];}};
  const assignSigners=async(kind:"content"|"supervisor",contentId:string,ids:string[])=>{
    const {error}=await supabase.rpc("set_content_signers",{p_kind:kind,p_content_id:contentId,p_profile_ids:ids});
    if(error)throw new Error("內容已儲存，但簽到名單設定失敗："+errorText(error)+" 請重新編輯這筆內容再儲存一次。");
  };

  const loadCardPrefs=useCallback(async()=>{
    if(!profile)return;
    const {data,error}=await supabase.from("user_card_prefs").select("content_item_id,color,pinned,sort_order").eq("user_id",profile.id);
    if(error)throw error;
    setCardPrefs(Object.fromEntries((data??[]).map((p:any)=>[p.content_item_id,p as CardPref])));
  },[profile]);
  useEffect(()=>{if(profile)loadCardPrefs().catch(e=>setNotice(errorText(e)));},[profile,loadCardPrefs]);

  // 卡片個人偏好：標色／釘選／排序都只影響自己（user_card_prefs，RLS 只限本人）
  const saveCardPref=async(item:Content,patch:Partial<CardPref>)=>{
    if(!profile)return;
    const prev=cardPrefs[item.id];
    const next:CardPref={content_item_id:item.id,color:prev?.color??null,pinned:prev?.pinned??false,sort_order:prev?.sort_order??null,...patch};
    setCardPrefs(p=>({...p,[item.id]:next}));
    const {error}=await supabase.from("user_card_prefs").upsert({user_id:profile.id,...next},{onConflict:"user_id,content_item_id"});
    if(error){setNotice(errorText(error));loadCardPrefs().catch(()=>undefined);}
  };
  const applyPersonalOrder=async(reordered:Content[])=>{
    if(!profile)return;
    const updates=reordered.map((x,i)=>({user_id:profile.id,content_item_id:x.id,color:cardPrefs[x.id]?.color??null,pinned:cardPrefs[x.id]?.pinned??false,sort_order:(i+1)*10}));
    setCardPrefs(p=>{const next={...p};updates.forEach(u=>{next[u.content_item_id]={content_item_id:u.content_item_id,color:u.color,pinned:u.pinned,sort_order:u.sort_order};});return next;});
    const {error}=await supabase.from("user_card_prefs").upsert(updates,{onConflict:"user_id,content_item_id"});
    if(error){setNotice(errorText(error));loadCardPrefs().catch(()=>undefined);}
  };
  const moveCard=async(item:Content,direction:number,list:Content[])=>{
    if(!profile)return;
    const index=list.findIndex(x=>x.id===item.id);const target=index+direction;
    if(index<0||target<0||target>=list.length)return;
    // 釘選與未釘選分開排序，不能跨組移動（釘選永遠在最前面）
    if(!!cardPrefs[item.id]?.pinned!==!!cardPrefs[list[target].id]?.pinned){setNotice(cardPrefs[item.id]?.pinned?"已釘選的都在最前面，取消釘選後才能往下移。":"釘選的會排在最前面，先釘選這筆就能往上。");return;}
    const reordered=[...list];[reordered[index],reordered[target]]=[reordered[target],reordered[index]];
    await applyPersonalOrder(reordered);
  };
  // 拖曳排序（卡片與表格列共用）：只改自己的個人順序，不影響其他人
  const reorderCard=async(dragged:Content,target:Content,before:boolean,list:Content[],respectPin:boolean)=>{
    if(!profile||dragged.id===target.id)return;
    if(respectPin&&!!cardPrefs[dragged.id]?.pinned!==!!cardPrefs[target.id]?.pinned){setNotice(cardPrefs[dragged.id]?.pinned?"已釘選的都在最前面，取消釘選後才能拖到未釘選那一區。":"釘選的會排在最前面，先釘選這筆就能拖到最前面那一區。");return;}
    const rest=list.filter(x=>x.id!==dragged.id);
    const idx=rest.findIndex(x=>x.id===target.id);if(idx<0)return;
    const at=before?idx:idx+1;
    const reordered=[...rest.slice(0,at),dragged,...rest.slice(at)];
    if(reordered.every((x,i)=>x.id===list[i]?.id))return;
    await applyPersonalOrder(reordered);
  };
  // 卡片顯示順序：自己釘選的在最前面，其次照自己排的順序，沒排過的照原順序
  const sortCards=(list:Content[])=>list.map((item,index)=>({item,index})).sort((a,b)=>{
    const pa=cardPrefs[a.item.id],pb=cardPrefs[b.item.id];
    if(!!pa?.pinned!==!!pb?.pinned)return pa?.pinned?-1:1;
    const sa=pa?.sort_order??Number.MAX_SAFE_INTEGER,sb=pb?.sort_order??Number.MAX_SAFE_INTEGER;
    if(sa!==sb)return sa-sb;
    return a.index-b.index;
  }).map(x=>x.item);
  // 表格顯示順序：自己釘選的在最前面，其次照自己拖曳排的個人順序，沒排過的照原順序（與卡片同一份個人設定）
  const sortPersonal=(list:Content[])=>list.map((item,index)=>({item,index})).sort((a,b)=>{
    const pa=cardPrefs[a.item.id],pb=cardPrefs[b.item.id];
    if(!!pa?.pinned!==!!pb?.pinned)return pa?.pinned?-1:1;
    const sa=pa?.sort_order??Number.MAX_SAFE_INTEGER,sb=pb?.sort_order??Number.MAX_SAFE_INTEGER;
    if(sa!==sb)return sa-sb;
    return a.index-b.index;
  }).map(x=>x.item);

  const canEditContent=(item:Content)=>item.module==="supervisor"?!!isManager:(permissionFor(item.module).can_update&&(isManager||profile?.department_id===item.department_id));
  const canDeleteContent=(item:Content)=>item.module==="supervisor"?!!isManager:(permissionFor(item.module).can_delete&&(isManager||profile?.department_id===item.department_id));
  // 內容拖曳移動區域：有編輯權力才能拖，目標區域也要有編輯權力（後端 RLS 同樣檢查新區域權限）
  const canDragContent=(item:Content)=>item.module!=="supervisor"&&canEditContent(item);
  const canDropOnModule=(moduleKey:string)=>!!dragContent&&dragContent.module!==moduleKey&&permissionFor(moduleKey).can_update;
  const moveContentToModule=async(item:Content,targetKey:string,targetLabel:string)=>{
    if(item.module===targetKey){setNotice(`「${item.title}」已經在「${targetLabel}」裡面了，不用移動。`);return;}
    if(!canDragContent(item)||!permissionFor(targetKey).can_update){setNotice("你沒有把這筆內容移到那個區域的權限，請找主管處理。");return;}
    if(!confirm(`把「${item.title}」移到「${targetLabel}」底下嗎？內容、附件、影片和排序都會保留。`))return;
    const movedCustom={...(item.custom_data??{})};delete movedCustom.__parent_step_id;
    const {error}=await supabase.from("content_items").update({module:targetKey,custom_data:movedCustom,updated_by:profile?.id}).eq("id",item.id);
    if(error){setNotice(errorText(error));return;}
    setNotice(`「${item.title}」已移到「${targetLabel}」，點左邊「${targetLabel}」就能看到。`);
    await loadContent();
  };
  // 群組標題（如「教務必修課」）本身不能放內容；主管把內容拖進去時，先把它變成放內容的區域再移動
  const isGroupMenu=(item:MenuItem)=>!item.module_id&&!builtinRoutes[item.route_key];
  const canDropOnMenu=(item:MenuItem)=>{if(!dragContent||item.route_key==="directory"||item.route_key==="pricing")return false;const mod=item.module_id?systemModules.find(m=>m.id===item.module_id&&m.is_enabled):undefined;if(mod)return canDropOnModule(mod.module_key);return isGroupMenu(item)&&!!isManager;};
  const convertGroupToModule=async(menu:MenuItem,source:Content):Promise<string|null>=>{
    const key=menu.route_key;
    const sourceConfig=normalizePageConfig(systemModules.find(m=>m.module_key===source.module)?.page_config,source.module);
    const {data,error}=await supabase.from("system_modules").insert({module_key:key,title:menu.label,description:"",icon:menu.icon,sort_order:menu.sort_order,page_config:{...defaultPageConfig,layout:sourceConfig.layout,content_format:"general"},created_by:profile?.id,updated_by:profile?.id}).select("*").single();
    if(error){setNotice(errorText(error));return null;}
    const {error:menuError}=await supabase.from("system_menu_items").update({module_id:data.id}).eq("id",menu.id);
    if(menuError){setNotice(errorText(menuError));return null;}
    const perms=allRoles.map(role=>{const mgr=role==="director"||role==="manager";return{role,module:key,can_read:menu.visibility_roles.includes(role),can_create:mgr,can_update:mgr,can_delete:mgr};});
    const {error:permError}=await supabase.from("role_permissions").insert(perms);
    if(permError){setNotice(errorText(permError));return null;}
    await loadSystemModules();
    return key;
  };
  const dropContentOnMenu=async(menu:MenuItem)=>{
    const dragged=dragContent;setDragOverMenuId(null);setDragContent(null);
    if(!dragged)return;
    const mod=menu.module_id?systemModules.find(m=>m.id===menu.module_id&&m.is_enabled):undefined;
    if(mod){if(canDropOnModule(mod.module_key))await moveContentToModule(dragged,mod.module_key,menu.label);return;}
    if(isGroupMenu(menu)&&isManager){
      if(!confirm(`「${menu.label}」目前只是群組標題，裡面不能放內容。把「${dragged.title}」拖進去，會先把「${menu.label}」變成放內容的區域，再把內容移進去。內容、附件、影片和排序都會保留。要繼續嗎？`))return;
      const key=await convertGroupToModule(menu,dragged);if(!key)return;
      const movedCustom={...(dragged.custom_data??{})};delete movedCustom.__parent_step_id;
      const {error}=await supabase.from("content_items").update({module:key,custom_data:movedCustom,updated_by:profile?.id}).eq("id",dragged.id);
      if(error){setNotice(errorText(error));return;}
      setNotice(`「${menu.label}」已變成放內容的區域，「${dragged.title}」已移進去，點左邊「${menu.label}」就能看到。`);
      await loadContent();
    }
  };
  const dragPropsFor=(item:Content)=>canDragContent(item)?{draggable:true,title:"按住拖到左邊其他區域放開，就能把這筆內容移過去",onDragStart:(e:React.DragEvent)=>{setDragContent(item);e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",item.id);}catch{}},onDragEnd:()=>{setDragContent(null);setDragOverMenuId(null);}}:{};
  // 步驟導覽左欄拖曳：拖到另一步驟中間=變成它的子步驟，拖到上/下邊緣=同層排序，拖到底部=拉回最上層。
  const applyStepDrop=async(dragged:Content,target:Content|null,mode:"before"|"after"|"inside"|"root")=>{
    setDragContent(null);setDragOverMenuId(null);
    if(!canEditContent(dragged)){setNotice("你沒有編輯這一步驟的權限，請找主管處理。");return;}
    const siblingsOf=(pid:string|null)=>buildStepTree(rows.filter(r=>r.module===dragged.module)).filter(n=>n.parentId===pid).map(n=>n.item);
    const oldParent=getParentStepId(dragged);
    let newParent:string|null=null;let insertBeforeId:string|null=null;
    if(mode==="root"){newParent=null;}
    else if(!target)return;
    else if(mode==="inside"){
      if(target.id===dragged.id||stepDescendantIds(rows,dragged.id).has(target.id)){setNotice("不能把步驟放到自己或自己的子步驟底下。");return;}
      newParent=target.id;
    }else{
      newParent=getParentStepId(target);
      if(newParent===dragged.id||(newParent&&stepDescendantIds(rows,dragged.id).has(newParent))){setNotice("不能把步驟放到自己的子步驟底下。");return;}
      if(mode==="before")insertBeforeId=target.id;
      else{const sib=siblingsOf(newParent).filter(x=>x.id!==dragged.id);const idx=sib.findIndex(x=>x.id===target.id);insertBeforeId=idx>=0&&idx+1<sib.length?sib[idx+1].id:null;}
    }
    const destSiblings=siblingsOf(newParent).filter(x=>x.id!==dragged.id);
    const insertAt=insertBeforeId?Math.max(0,destSiblings.findIndex(x=>x.id===insertBeforeId)):destSiblings.length;
    const destOrdered=[...destSiblings.slice(0,insertAt),dragged,...destSiblings.slice(insertAt)];
    const sourceOrdered=oldParent===newParent?[]:siblingsOf(oldParent).filter(x=>x.id!==dragged.id);
    const updates=new Map<string,{sort_order:number;custom_data:Record<string,unknown>}>();
    destOrdered.forEach((x,i)=>{const cd={...(x.custom_data??{})};if(x.id===dragged.id){if(newParent)cd.__parent_step_id=newParent;else delete cd.__parent_step_id;}updates.set(x.id,{sort_order:i+1,custom_data:cd});});
    sourceOrdered.forEach((x,i)=>updates.set(x.id,{sort_order:i+1,custom_data:{...(x.custom_data??{})}}));
    // 同步舊的 step_code 欄位成階層編號（01、01.1…），閱讀視窗才不會顯示舊編號
    const simulated=rows.filter(r=>r.module===dragged.module).map(r=>updates.has(r.id)?{...r,...updates.get(r.id)}:r);
    const numberById=new Map(buildStepTree(simulated).map(n=>[n.item.id,n.number]));
    simulated.forEach(r=>{const num=numberById.get(r.id);if(num&&r.step_code!==num){const prev=updates.get(r.id);updates.set(r.id,{sort_order:prev?.sort_order??r.sort_order??1,custom_data:prev?.custom_data??{...(r.custom_data??{})},step_code:num} as any);}});
    const changed=[...updates.entries()].filter(([id,u])=>{const cur=rows.find(r=>r.id===id);return cur&&(cur.sort_order!==u.sort_order||getParentStepId(cur)!==(typeof u.custom_data.__parent_step_id==="string"?u.custom_data.__parent_step_id:null)||((u as any).step_code&&cur.step_code!==(u as any).step_code));});
    if(!changed.length){setNotice(`「${dragged.title}」已經在這個位置了。`);return;}
    const blocked=changed.map(([id])=>rows.find(r=>r.id===id)).find(x=>x&&!canEditContent(x));
    if(blocked){setNotice(`「${blocked.title}」不是你能編輯的步驟，順序沒辦法一起調整，請找主管處理。`);return;}
    setRows(prev=>prev.map(r=>updates.has(r.id)?{...r,...updates.get(r.id)}:r));
    try{
      for(const [id,u] of changed){const {error}=await supabase.from("content_items").update({...u,updated_by:profile?.id}).eq("id",id);if(error)throw error;}
      setNotice(mode==="inside"&&target?`「${dragged.title}」已放到「${target.title}」底下成為子步驟，編號已自動重編。`:mode==="root"&&oldParent?`「${dragged.title}」已拉回最上層，編號已自動重編。`:`「${dragged.title}」順序已調整，編號已自動重編。`);
      await loadContent();
    }catch(err){setNotice(errorText(err));await loadContent();}
  };
  // 左邊區域拖曳：主管按住區域拖曳排順序（同層自動重編 1、2、3…並同步控制台步驟排序）、
  // 拖到某區域中間放開放入成為支線、拖到上方提示區拉回最上層。系統頁面只能排序，不能被放入也不能收支線。
  const isSystemPageMenu=(item:MenuItem)=>!item.module_id&&!!builtinRoutes[item.route_key];
  const canDragMenu=(item:MenuItem)=>!!isManager;
  const menuDropMode=(dragged:MenuItem,target:MenuItem,e:React.DragEvent):"before"|"after"|"inside"|null=>{
    if(dragged.id===target.id)return null;
    const descendants=menuDescendants(dragged.id);
    if(descendants.includes(target.id))return null;
    const rect=(e.currentTarget as HTMLElement).getBoundingClientRect();
    const ratio=rect.height?(e.clientY-rect.top)/rect.height:0.5;
    const canInside=!isSystemPageMenu(dragged)&&!isSystemPageMenu(target);
    if(canInside&&ratio>0.28&&ratio<0.72)return "inside";
    const newParent=target.parent_id??null;
    if(isSystemPageMenu(dragged)&&newParent)return null;
    if(newParent&&(newParent===dragged.id||descendants.includes(newParent)))return null;
    return ratio<0.5?"before":"after";
  };
  const applyMenuDrop=async(dragged:MenuItem,newParentId:string|null,insertBeforeId:string|null)=>{
    const oldParentId=dragged.parent_id??null;
    const destSiblings=sortedMenuSiblings(newParentId).filter(m=>m.id!==dragged.id);
    const insertAt=insertBeforeId?Math.max(0,destSiblings.findIndex(m=>m.id===insertBeforeId)):destSiblings.length;
    const destOrdered=[...destSiblings.slice(0,insertAt),{...dragged,parent_id:newParentId},...destSiblings.slice(insertAt)];
    const sourceOrdered=oldParentId===newParentId?[]:sortedMenuSiblings(oldParentId).filter(m=>m.id!==dragged.id);
    const updates=new Map<string,{parent_id:string|null;sort_order:number}>();
    destOrdered.forEach((m,i)=>updates.set(m.id,{parent_id:newParentId,sort_order:i+1}));
    sourceOrdered.forEach((m,i)=>updates.set(m.id,{parent_id:oldParentId,sort_order:i+1}));
    const changed=[...updates.entries()].filter(([id,u])=>{const cur=menuItems.find(m=>m.id===id);return cur&&((cur.parent_id??null)!==u.parent_id||cur.sort_order!==u.sort_order);});
    if(!changed.length){setNotice(`「${dragged.label}」已經在這個位置了。`);return;}
    setMenuItems(prev=>prev.map(m=>updates.has(m.id)?{...m,...updates.get(m.id)}:m));
    try{
      for(const [id,u] of changed){
        const {error}=await supabase.from("system_menu_items").update(u).eq("id",id);
        if(error)throw error;
        const modId=menuItems.find(m=>m.id===id)?.module_id;
        if(modId){const {error:modError}=await supabase.from("system_modules").update({sort_order:u.sort_order,updated_by:profile?.id}).eq("id",modId);if(modError)throw modError;}
      }
      if(newParentId)setExpandedMenus(prev=>({...prev,[newParentId]:true}));
      const parentLabel=newParentId?menuItems.find(m=>m.id===newParentId)?.label:"";
      setNotice(newParentId&&oldParentId!==newParentId?`「${dragged.label}」已放入「${parentLabel}」底下成為支線，順序編號已自動重編。`:!newParentId&&oldParentId?`「${dragged.label}」已拉回最上層，順序編號已自動重編。`:`「${dragged.label}」順序已調整，編號已自動重編。`);
      await loadSystemModules();
    }catch(err){setNotice(errorText(err));await loadSystemModules();}
  };
  const dropMenuOnTarget=async(target:MenuItem)=>{
    const dragged=dragMenu;const hint=dragMenuHint;
    setDragMenu(null);setDragMenuHint(null);setDragRootHint(false);
    if(!dragged||!hint||hint.id!==target.id)return;
    if(hint.mode==="inside")await applyMenuDrop(dragged,target.id,null);
    else if(hint.mode==="before")await applyMenuDrop(dragged,target.parent_id??null,target.id);
    else{const siblings=sortedMenuSiblings(target.parent_id??null).filter(m=>m.id!==dragged.id);const idx=siblings.findIndex(m=>m.id===target.id);await applyMenuDrop(dragged,target.parent_id??null,idx>=0&&idx+1<siblings.length?siblings[idx+1].id:null);}
  };

  // 通訊錄：處長/經理可改所有人；業務/SDR 只能新增/修改自己（profile_id 綁登入帳號，RLS 同步把關）
  const myContact=contacts.find(c=>c.profile_id===profile?.id);
  const canEditContact=(c:DirectoryContact)=>!!isManager||c.profile_id===profile?.id;
  const openContactForm=(c:DirectoryContact|null)=>{setEditingContact(c);setContactPhotoPreview(null);setContactPhotoRemoved(false);setShowContactForm(true);};
  const saveContact=async(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();if(!profile||busy)return;
    const fd=new FormData(e.currentTarget);
    const chineseName=String(fd.get("chinese_name")??"").trim();
    if(!chineseName){setNotice("中文名字必填。");return;}
    const boundProfileId=isManager?(String(fd.get("profile_id")??"")||null):profile.id;
    if(!isManager&&editingContact&&editingContact.profile_id!==profile.id){setNotice("你只能修改自己的資料。");return;}
    if(!editingContact&&boundProfileId&&contacts.some(c=>c.profile_id===boundProfileId)){setNotice("這位同仁已經有通訊錄資料了，請直接編輯那一筆，不要重複新增。");return;}
    const month=Number(fd.get("birthday_month")??0)||null;
    const day=Number(fd.get("birthday_day")??0)||null;
    if((month&&!day)||(!month&&day)){setNotice("生日請把月和日都選好，或兩個都留空。");return;}
    setBusy(true);let uploadedPath:string|null=null;
    try{
      let photoPath=contactPhotoRemoved?null:(editingContact?.photo_path??null);
      const photoFile=fd.get("photo");
      if(photoFile instanceof File&&photoFile.size>0){
        if(!photoFile.type.startsWith("image/"))throw new Error("個人照片請選圖片檔案。");
        if(photoFile.size>10*1024*1024)throw new Error("個人照片超過 10 MB，請換小一點的照片。");
        const ext=(photoFile.name.split(".").pop()??"jpg").toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg";
        const ownerFolder=boundProfileId??profile.id;
        uploadedPath=`directory/${ownerFolder}/${crypto.randomUUID()}.${ext}`;
        const {error:upError}=await supabase.storage.from("knowledge-attachments").upload(uploadedPath,photoFile,{cacheControl:"3600",upsert:false,contentType:photoFile.type});
        if(upError)throw new Error(friendlyStorageError(upError.message));
        photoPath=uploadedPath;
      }
      const payload={profile_id:boundProfileId,group_name:String(fd.get("group_name")??"").trim(),chinese_name:chineseName,english_name:String(fd.get("english_name")??"").trim(),phone:String(fd.get("phone")??"").trim(),birthday_month:month,birthday_day:day,hire_date:String(fd.get("hire_date")??"")||null,photo_path:photoPath,updated_by:profile.id,updated_at:new Date().toISOString()};
      const result=editingContact
        ?await supabase.from("directory_contacts").update(payload).eq("id",editingContact.id)
        :await supabase.from("directory_contacts").insert({...payload,sort_order:Math.max(0,...contacts.map(c=>c.sort_order))+10,created_by:profile.id});
      if(result.error)throw result.error;
      const oldPhoto=editingContact?.photo_path;
      if(oldPhoto&&oldPhoto!==photoPath)await supabase.storage.from("knowledge-attachments").remove([oldPhoto]);
      setShowContactForm(false);setEditingContact(null);
      setNotice(editingContact?"聯絡人資料已更新。":"聯絡人已新增。");
      await loadContacts();
    }catch(err){
      if(uploadedPath)await supabase.storage.from("knowledge-attachments").remove([uploadedPath]);
      setNotice(errorText(err));
    }finally{setBusy(false);}
  };
  const deleteContact=async(c:DirectoryContact)=>{
    if(!isManager)return;
    if(!confirm(`確定刪除「${c.chinese_name}」的通訊錄資料？照片也會一起刪除，不能復原。`))return;
    const {error}=await supabase.from("directory_contacts").delete().eq("id",c.id);
    if(error){setNotice(errorText(error));return;}
    if(c.photo_path)await supabase.storage.from("knowledge-attachments").remove([c.photo_path]);
    setNotice(`「${c.chinese_name}」的通訊錄資料已刪除。`);
    await loadContacts();
  };
  const dropContactOn=async(target:DirectoryContact)=>{
    const dragged=dragContact;setDragContact(null);
    if(!dragged||!isManager||dragged.id===target.id)return;
    const ordered=[...contacts].sort((a,b)=>a.sort_order-b.sort_order||a.created_at.localeCompare(b.created_at));
    const from=ordered.findIndex(c=>c.id===dragged.id);const to=ordered.findIndex(c=>c.id===target.id);
    if(from<0||to<0)return;
    const [moved]=ordered.splice(from,1);ordered.splice(to,0,moved);
    setContacts(ordered.map((c,i)=>({...c,sort_order:(i+1)*10})));
    try{
      for(let i=0;i<ordered.length;i++){
        if(ordered[i].sort_order===(i+1)*10)continue;
        const {error}=await supabase.from("directory_contacts").update({sort_order:(i+1)*10,updated_by:profile?.id}).eq("id",ordered[i].id);
        if(error)throw error;
      }
      setNotice("通訊錄順序已調整。");
      await loadContacts();
    }catch(err){setNotice(errorText(err));await loadContacts();}
  };
  const visibleRows=useMemo(()=>rows.filter(r=>{const haystack=[statusLabel(effectiveStatus(r)),r.title,r.summary??"",r.content,moduleTitleByKey(r.module),r.stage??"",r.version??"",r.resolution_summary??"",r.reference_note??"",r.reference_url??"",sourceLabel(r),r.source_other??"",JSON.stringify(r.video_links??[]),JSON.stringify(getWebpages(r).map(w=>w.title??"")),isAnnouncementLike(r)?"":JSON.stringify(r.blocks??[]),JSON.stringify(r.attachments??[]),JSON.stringify((r.source_screenshots??[]).map(f=>f.name)),JSON.stringify(Object.fromEntries(Object.entries(r.custom_data??{}).filter(([k])=>!k.startsWith("__")))),(r.tags??[]).join(" ")].join(" ").toLowerCase();const local=activeModule?localQuery.trim().toLowerCase():"";const topQuery=activeModule?"":tab==="dashboard"?query.trim().toLowerCase():["supervisor","favorites"].includes(tab)?areaQuery.trim().toLowerCase():"";return (!topQuery||haystack.includes(topQuery))&&(!local||haystack.includes(local))&&(filterDepartment==="dept_k"||r.department_id===filterDepartment||r.department_id==="dept_k");}),[rows,query,areaQuery,localQuery,activeModule,tab,systemModules,filterDepartment]); // eslint-disable-line react-hooks/exhaustive-deps
  const filteredAccounts=useMemo(()=>accounts.filter(a=>{const q=areaQuery.trim().toLowerCase();const haystack=[a.chinese_name,a.english_name,a.username,roleLabels[a.role],a.department_id?deptLabels[a.department_id]:"業務處"].join(" ").toLowerCase();return (!q||haystack.includes(q))&&(filterDepartment==="dept_k"||a.department_id===filterDepartment||!a.department_id);}),[accounts,areaQuery,filterDepartment]);

  // 近期工作摘要：近 3 天新增（依建立時間），公告/會議紀錄分開計，其他區域另外列
  const recentCutoff=Date.now()-3*24*60*60*1000;
  const recentAll=rows.filter(r=>new Date(r.created_at).getTime()>=recentCutoff).sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime());
  const recentRows=recentAll.filter(r=>filterDepartment==="dept_k"||r.department_id===filterDepartment||r.department_id==="dept_k");
  const isMeeting=(r:Content)=>r.module==="announcement"&&!!r.meeting_date;
  const recentAnnounce=recentRows.filter(r=>r.module==="announcement"&&!isMeeting(r));
  const recentMeeting=recentRows.filter(isMeeting);
  const recentOther=recentRows.filter(r=>r.module!=="announcement");
  // 總覽只是通知：每區只顯示近 3 天最新 5 件，不做釘選/標色/排序
  const recentAnnounceMeeting=[...recentAnnounce,...recentMeeting].sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime()).slice(0,5);
  const recentOtherTop=recentOther.slice(0,5);
  const summaryAnnounceMeeting=recentAll.filter(r=>r.module==="announcement").slice(0,5);
  const summaryOther=recentAll.filter(r=>r.module!=="announcement").slice(0,5);
  const summaryCounts={announce:recentAll.filter(r=>r.module==="announcement"&&!isMeeting(r)).length,meeting:recentAll.filter(isMeeting).length,other:recentAll.filter(r=>r.module!=="announcement").length};
  const closeSummary=()=>{setShowSummary(false);const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());savePreferences({last_summary_date:today});};
  const summaryRow=(item:Content)=><button type="button" className="summary-row" key={item.id} onClick={()=>setReadingItem(item)}><span className="summary-row-main"><strong>{item.title}</strong><small>{isMeeting(item)?"會議紀錄":moduleTitleByKey(item.module)} · {deptLabels[item.department_id]??"主管區"}{sourceLabel(item)?` · 來源：${sourceLabel(item)}`:""}</small></span><time>{new Date(item.created_at).toLocaleString("zh-TW",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})}</time></button>;
  const summaryCard=(item:Content)=><button type="button" className="summary-card" key={item.id} onClick={()=>setReadingItem(item)} title="點卡片打開閱讀"><strong>{item.title}</strong><small>{isMeeting(item)?"會議紀錄":moduleTitleByKey(item.module)} · {deptLabels[item.department_id]??"主管區"}{sourceLabel(item)?` · 來源：${sourceLabel(item)}`:""}</small><time>{new Date(item.created_at).toLocaleString("zh-TW",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})}</time></button>;
  async function signIn(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setNotice("");const fd=new FormData(e.currentTarget);const username=String(fd.get("username")).trim().toLowerCase();const authEmail=/^[a-z0-9]+$/.test(username)?username+"@accounts.oneclass.invalid":null;if(!authEmail){setNotice("公司帳號只能使用英文字母與數字。");setBusy(false);return;}const {error}=await supabase.auth.signInWithPassword({email:authEmail,password:String(fd.get("password"))});if(error)setNotice("帳號或密碼錯誤");setBusy(false);}
  async function signOut(){await supabase.auth.signOut();setSession(null);setProfile(null);}
  useEffect(()=>{if(tab!=="settings"||!isManager)return;let active=true;setStorageReady(null);supabase.storage.from("knowledge-attachments").list("",{limit:1}).then(({error})=>{if(!active)return;setStorageReady(!error);});return ()=>{active=false;};},[tab,isManager]);
  async function setupAttachmentStorage(){setStorageSetupBusy(true);const {data,error}=await supabase.functions.invoke("setup-attachment-storage",{body:{}});if(!error&&!data?.error)setStorageReady(true);setNotice(error?.message??data?.error??"附件儲存空間已啟用，上傳檔案可正常使用。");setStorageSetupBusy(false);}

  async function toggleBookmark(item:Content){if(!profile||item.module==="supervisor")return;const exists=bookmarkedIds.includes(item.id);const result=exists?await supabase.from("user_bookmarks").delete().eq("user_id",profile.id).eq("content_id",item.id):await supabase.from("user_bookmarks").insert({user_id:profile.id,content_id:item.id});if(result.error)setNotice(errorText(result.error));else{setBookmarkedIds(prev=>exists?prev.filter(id=>id!==item.id):[...prev,item.id]);if(tab==="favorites"&&exists)setRows(prev=>prev.filter(row=>row.id!==item.id));}}

  async function savePreferences(next:Partial<{theme:string;font_scale:number;card_grid:string;last_summary_date:string}>){if(!profile)return;const value={user_id:profile.id,theme:next.theme??(dark?"dark":"light"),font_scale:next.font_scale??fontScale,card_grid:next.card_grid??grid,...(next.last_summary_date?{last_summary_date:next.last_summary_date}:{})};const {error}=await supabase.from("user_preferences").upsert(value);if(error)setNotice(errorText(error));}

  async function uploadFiles(files:File[],existing:Attachment[]=[],folder="content"):Promise<Attachment[]>{
    if(!profile)return existing;
    if(!files.length)return existing;
    const allowed=new Set(["image/png","image/jpeg","image/webp","image/gif","application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation","text/plain","text/csv","text/html"]);
    const uploaded:Attachment[]=[];
    try{
      for(const file of files){
        const extMime:Record<string,string>={html:"text/html",htm:"text/html",txt:"text/plain",csv:"text/csv",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif"};const mimeType=file.type||extMime[(file.name.split(".").pop()??"").toLowerCase()]||"";if(!allowed.has(mimeType))throw new Error(`不支援的附件格式：${file.name}`);
        if(file.size>10*1024*1024)throw new Error(`附件超過 10 MB：${file.name}`);
        const safeName=(file.name||"screenshot.png").replace(/[^A-Za-z0-9_.-]/g,"_");
        const path=`${folder}/${crypto.randomUUID()}-${safeName}`;
        const {error}=await supabase.storage.from("knowledge-attachments").upload(path,file,{cacheControl:"3600",upsert:false,contentType:mimeType});
        if(error)throw new Error(friendlyStorageError(error.message));
        uploaded.push({name:file.name||"來源截圖.png",path,mime_type:mimeType,size:file.size,uploaded_at:new Date().toISOString(),uploaded_by:profile.id});
      }
      return [...existing,...uploaded];
    }catch(error){
      if(uploaded.length)await supabase.storage.from("knowledge-attachments").remove(uploaded.map(file=>file.path));
      throw error;
    }
  }

  async function uploadAttachments(fd:FormData,existing:Attachment[]=[]):Promise<Attachment[]>{
    const files=fd.getAll("attachments").filter((value):value is File=>value instanceof File&&value.size>0);
    return uploadFiles(files,existing,"content");
  }

  function parseAnnouncementSource(fd:FormData):{source_type:string|null;source_other:string|null}|null{
    const sourceType=String(fd.get("source_type")??"").trim();
    const sourceOther=String(fd.get("source_other")??"").trim();
    if(!sourceType)return{source_type:null,source_other:null};
    if(!sourceOptions.some(o=>o.value===sourceType)){setNotice("資料來源選項不正確，請重新選擇。");return null;}
    if(sourceType==="other"&&!sourceOther){setNotice("資料來源選「其他」時，請填寫來源名稱。");return null;}
    return{source_type:sourceType,source_other:sourceType==="other"?sourceOther:null};
  }

  async function uploadSourceScreenshots(fd:FormData):Promise<{screenshots:Attachment[];uploaded:Attachment[];removedPaths:string[]}>{
    let kept:Attachment[]=[];
    try{const parsed=JSON.parse(String(fd.get("source_screenshots_existing")??"[]"));if(Array.isArray(parsed))kept=parsed.filter((f:any)=>f&&typeof f.path==="string"&&typeof f.name==="string");}catch{kept=[];}
    // 只接受原本就屬於這筆內容的截圖，避免表單被塞入別人的檔案路徑
    const original=editing?.source_screenshots??[];
    kept=kept.filter(f=>original.some(old=>old.path===f.path));
    const files=fd.getAll("source_screenshots").filter((value):value is File=>value instanceof File&&value.size>0);
    if(kept.length+files.length>10)throw new Error("來源截圖最多 10 張，請移除一些再儲存。");
    for(const file of files){
      const ext=(file.name.split(".").pop()??"").toLowerCase();
      if(!file.type.startsWith("image/")&&!["png","jpg","jpeg","webp","gif"].includes(ext))throw new Error(`來源截圖只能放圖片：${file.name||"貼上的內容"}`);
      if(file.size>10*1024*1024)throw new Error(`來源截圖超過 10 MB：${file.name||"貼上的圖片"}`);
    }
    const screenshots=await uploadFiles(files,kept,"source-screenshots");
    return{screenshots,uploaded:screenshots.filter(f=>!kept.some(old=>old.path===f.path)),removedPaths:original.filter(old=>!kept.some(f=>f.path===old.path)).map(f=>f.path)};
  }

  async function openAttachment(file:Attachment){
    const {data,error}=await supabase.storage.from("knowledge-attachments").createSignedUrl(file.path,300);
    if(error){setNotice(friendlyStorageError(error.message));return;}
    window.open(data.signedUrl,"_blank","noopener,noreferrer");
  }

  function parseVideoLinks(fd:FormData):VideoLink[]|null{
    let parsed:unknown=[];try{parsed=JSON.parse(String(fd.get("video_links")??"[]"));}catch{setNotice("影片連結格式錯誤，請重新整理後再試。");return null;}
    if(!Array.isArray(parsed)){setNotice("影片連結格式錯誤，請重新整理後再試。");return null;}
    const rows=parsed.map((x:any)=>({title:String(x?.title??"").trim(),url:String(x?.url??"").trim()})).filter(x=>x.url||x.title);
    if(rows.length>10){setNotice("影片連結最多 10 個，請移除一些再儲存。");return null;}
    for(const row of rows){if(!/^https?:\/\/[^\s]+$/i.test(row.url)){setNotice("影片連結格式不正確，請貼上完整的 https:// 網址，或移除該筆。");return null;}}
    return rows.map(x=>({title:x.title||undefined,url:x.url}));
  }

  async function buildWebpages(fd:FormData):Promise<{list:Webpage[];warning:string}|null>{
    let modes:string[]=[];try{const parsed=JSON.parse(String(fd.get("webpage_modes")??"[]"));if(Array.isArray(parsed))modes=parsed.map(String);}catch{setNotice("匯入網頁格式錯誤，請重新整理後再試。");return null;}
    if(modes.length>10){setNotice("匯入網頁最多 10 筆，請移除一些再儲存。");return null;}
    const existingList=editing?getWebpages(editing):[];
    const list:Webpage[]=[];let warning="";
    for(let i=0;i<modes.length;i++){
      const mode=modes[i];const label=`第 ${i+1} 筆匯入網頁`;const title=String(fd.get(`webpage_title_${i}`)??"").trim()||undefined;
      if(mode==="none")continue;
      if(mode==="url"){const url=String(fd.get(`webpage_url_${i}`)??"").trim();if(!/^https?:\/\/[^\s]+$/i.test(url)){setNotice(`${label}網址格式不正確，請貼上完整的 https:// 網址。`);return null;}
        if(canvaEmbedUrl(url))list.push({kind:"url",url,name:"Canva 簡報",title});
        else if(youtubeEmbedUrl(url))list.push({kind:"url",url,name:"YouTube 影片",title});
        else{setNotice(`正在抓取${label}內容到系統內，請稍候…`);const {data:fetched,error:fetchError}=await supabase.functions.invoke("fetch-webpage",{body:{url}});if(!fetchError&&fetched?.html)list.push({kind:"html",html:fetched.html,url,name:fetched.title||undefined,title});else{list.push({kind:"url",url,title});warning=`${label}這次抓不到內容，已先存成連結，開啟時會再嘗試抓進系統存檔；也可以改上傳 .html 檔。`;}}}
      else if(mode==="paste"){const html=String(fd.get(`webpage_html_${i}`)??"");if(!html.trim()){setNotice(`請貼上${label}的 HTML 程式碼，或移除這一筆。`);return null;}if(new Blob([html]).size>10*1024*1024){setNotice(`${label}內容超過 10 MB，請縮小後再匯入。`);return null;}list.push({kind:"html",html,title});}
      else if(mode==="file"){const wf=fd.get(`webpage_file_${i}`);if(wf instanceof File&&wf.size>0){if(!/\.html?$/i.test(wf.name)){setNotice(`${label}請選擇 .html 網頁檔案。`);return null;}if(wf.size>10*1024*1024){setNotice(`${label}檔案超過 10 MB，請換小一點的檔案。`);return null;}list.push({kind:"html",html:await wf.text(),name:wf.name,title});}else if(existingList[i]?.kind==="html")list.push({...existingList[i],title});else{setNotice(`請選擇${label}要匯入的 .html 網頁檔案，或移除這一筆。`);return null;}}
    }
    return{list,warning};
  }

  async function saveSupervisor(e:FormEvent<HTMLFormElement>){
    // 主管公告表單與「公告與會議紀錄」一致：摘要、內容、資料來源與來源截圖、匯入網頁、連結、附件、標籤、期間、會議/決議、狀態、置頂（兩區都不用內容積木）。
    // 資料仍存 supervisor_announcements（僅處長/經理 RLS 隔離），不進 content_items。
    e.preventDefault();if(!profile||busy)return;setBusy(true);setNotice("");const fd=new FormData(e.currentTarget);let uploaded:Attachment[]=[];
    try{
      const source=parseAnnouncementSource(fd);if(!source){setBusy(false);return;}const videoLinks=parseVideoLinks(fd);if(!videoLinks){setBusy(false);return;}
      const customData:Record<string,unknown>={...(editing?.custom_data??{})};
      customData.__section_order=parseSectionOrderValue(fd.get("section_order"));
      const builtWebpages=await buildWebpages(fd);if(!builtWebpages){setBusy(false);return;}
      if(builtWebpages.list.length){customData.__webpages=builtWebpages.list;customData.__webpage=builtWebpages.list[0];}else{delete customData.__webpages;delete customData.__webpage;}
      const webpageFetchWarning=builtWebpages.warning;
      const attachments=await uploadAttachments(fd,editing?.attachments??[]);uploaded=attachments.filter(file=>!(editing?.attachments??[]).some(old=>old.path===file.path));
      const sourceShots=await uploadSourceScreenshots(fd);uploaded=[...uploaded,...sourceShots.uploaded];
      // 主管公告不再編輯內容積木；舊積木資料保留不刪，只是不顯示。
      const blocks=editing?.blocks??[];
      const payload={department_id:String(fd.get("department_id")),title:String(fd.get("title")).trim(),summary:editing?.summary??null,content:String(fd.get("content")??""),blocks,custom_data:customData,...source,source_screenshots:sourceShots.screenshots,video_links:videoLinks,start_date:fd.get("start_date_mode")==="date"?String(fd.get("start_date")??"")||null:null,end_date:fd.get("end_date_mode")==="date"?String(fd.get("end_date")??"")||null:null,start_date_mode:String(fd.get("start_date_mode")??"none"),end_date_mode:String(fd.get("end_date_mode")??"none"),meeting_date:String(fd.get("meeting_date")??"")||null,resolution_summary:editing?.resolution_summary??null,reference_url:String(fd.get("reference_url")??"").trim()||null,reference_note:editing?.reference_note??null,status:fd.get("status")==="expired"?"expired":autoStatus(fd.get("start_date_mode")==="date"?String(fd.get("start_date")??"")||null:null,fd.get("end_date_mode")==="date"?String(fd.get("end_date")??"")||null:null),is_pinned:fd.get("is_pinned")==="on",tags:String(fd.get("tags")??"").split(",").map(x=>x.trim()).filter(Boolean),attachments,created_by:editing?.id?undefined:profile.id,updated_by:profile.id};
      const result=editing?await supabase.from("supervisor_announcements").update(payload).eq("id",editing.id).select("*").single():await supabase.from("supervisor_announcements").insert(payload).select("*").single();
      if(result.error){if(uploaded.length)await supabase.storage.from("knowledge-attachments").remove(uploaded.map(file=>file.path));throw result.error;}
      await assignSigners("supervisor",result.data.id,parseSignerIds(fd));
      if(sourceShots.removedPaths.length)await supabase.storage.from("knowledge-attachments").remove(sourceShots.removedPaths);
      setNotice(webpageFetchWarning?`主管公告已儲存，但${webpageFetchWarning}`:"主管公告已儲存");setShowSupervisorForm(false);setEditing(null);await loadContent();
    }catch(error){setNotice(errorText(error));}finally{setBusy(false);}
  }

  async function saveContent(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!profile||!activeModule||busy)return;setBusy(true);setNotice("");const fd=new FormData(e.currentTarget);let uploaded:Attachment[]=[];
    try{
      const source=activeIsAnnouncement?parseAnnouncementSource(fd):null;if(activeIsAnnouncement&&!source){setBusy(false);return;}const videoLinks=parseVideoLinks(fd);if(!videoLinks){setBusy(false);return;}
      const customData:Record<string,unknown>={...(editing?.custom_data??{})};
      customData.__section_order=parseSectionOrderValue(fd.get("section_order"));
      for(const field of activeFields){
        const raw=fd.get("custom_"+field.field_key);
        let value:unknown;
        if(field.field_type==="checkbox")value=raw==="on";
        else if(field.field_type==="number")value=(raw===""||raw===null)?null:Number(raw);
        else value=String(raw??"").trim();
        if(field.field_type==="number"&&value!==null&&Number.isNaN(value as number)){setNotice(`「${field.label}」必須是數字。`);setBusy(false);return;}
        if(field.is_required&&(value===""||value===null||(field.field_type==="checkbox"&&value!==true))){setNotice(`「${field.label}」為必填欄位。`);setBusy(false);return;}
        if(value===""||value===null)delete customData[field.field_key];else customData[field.field_key]=value;
      }
      const builtWebpages=await buildWebpages(fd);if(!builtWebpages){setBusy(false);return;}
      if(builtWebpages.list.length){customData.__webpages=builtWebpages.list;customData.__webpage=builtWebpages.list[0];}else{delete customData.__webpages;delete customData.__webpage;}
      const webpageFetchWarning=builtWebpages.warning;
      const attachments=await uploadAttachments(fd,editing?.attachments??[]);uploaded=attachments.filter(file=>!(editing?.attachments??[]).some(old=>old.path===file.path));
      const sourceShots=activeIsAnnouncement?await uploadSourceScreenshots(fd):null;if(sourceShots)uploaded=[...uploaded,...sourceShots.uploaded];
      // 公告會議型不編輯內容積木；舊積木資料保留不刪，只是不顯示。一般型照常編輯積木。
      let blocks:ContentBlock[]=editing?.blocks??[];
      if(!activeIsAnnouncement){try{const parsed=JSON.parse(String(fd.get("blocks")??"[]"));if(!Array.isArray(parsed))throw new Error();blocks=parsed;}catch{setNotice("內容積木格式錯誤，請重新整理後再試。");setBusy(false);return;}}
      let targetModule=editing?String(fd.get("move_to_module")??activeModule):activeModule;
      if(editing&&targetModule.startsWith("group:")){const menu=menuItems.find(x=>x.id===targetModule.slice(6));if(!menu){setNotice("找不到那個區域，請重新整理後再試。");setBusy(false);return;}const converted=await convertGroupToModule(menu,editing);if(!converted){setBusy(false);return;}targetModule=converted;}const targetLayout=normalizePageConfig(systemModules.find(m=>m.module_key===targetModule)?.page_config,targetModule).layout;
      // 步驟父層：只能放在同區域的另一步驟底下，不能放自己或自己的子步驟；移到別的區域就拉回最上層。
      const parentStepId=String(fd.get("parent_step_id")??"");
      if(parentStepId&&(targetModule==="onboarding"||targetLayout==="steps")){
        const parentRow=rows.find(r=>r.id===parentStepId&&r.module===targetModule);
        if(!parentRow||parentStepId===editing?.id||(editing&&stepDescendantIds(rows,editing.id).has(parentStepId))){setNotice("「放在哪個步驟底下」選的步驟不正確，請重新選擇（不能放在自己或自己的子步驟底下）。");setBusy(false);return;}
        customData.__parent_step_id=parentStepId;
      }else delete customData.__parent_step_id;
      const payload={module:targetModule,blocks,...(source??{}),...(sourceShots?{source_screenshots:sourceShots.screenshots}:{}),department_id:String(fd.get("department_id")),title:String(fd.get("title")).trim(),step_code:(targetModule==="onboarding"||targetLayout==="steps")?(()=>{const so=Math.max(1,Number(fd.get("sort_order")??1)||1);const pid=typeof customData.__parent_step_id==="string"?customData.__parent_step_id:null;if(!pid)return String(so).padStart(2,"0");const parentNumber=buildStepTree(rows.filter(r=>r.module===targetModule)).find(n=>n.item.id===pid)?.number;return parentNumber?`${parentNumber}.${so}`:String(so).padStart(2,"0");})():null,sort_order:Math.max(1,Number(fd.get("sort_order")??1)||1),version:String(fd.get("version")??"").trim()||null,effective_date:String(fd.get("effective_date")??"")||null,stage:String(fd.get("stage")??"").trim()||null,summary:editing?.summary??null,content:String(fd.get("content")??""),tags:String(fd.get("tags")??"").split(",").map(x=>x.trim()).filter(Boolean),status:activeIsAnnouncement?(fd.get("status")==="expired"?"expired":autoStatus(fd.get("start_date_mode")==="date"?String(fd.get("start_date")??"")||null:null,fd.get("end_date_mode")==="date"?String(fd.get("end_date")??"")||null:null)):String(fd.get("status")),is_pinned:fd.get("is_pinned")==="on",start_date:activeIsAnnouncement?(fd.get("start_date_mode")==="date"?String(fd.get("start_date")??"")||null:null):(editing?.start_date??null),end_date:activeIsAnnouncement?(fd.get("end_date_mode")==="date"?String(fd.get("end_date")??"")||null:null):(editing?.end_date??null),start_date_mode:activeIsAnnouncement?String(fd.get("start_date_mode")??"none"):(editing?.start_date_mode??null),end_date_mode:activeIsAnnouncement?String(fd.get("end_date_mode")??"none"):(editing?.end_date_mode??null),meeting_date:activeIsAnnouncement?String(fd.get("meeting_date")??"")||null:(editing?.meeting_date??null),resolution_summary:editing?.resolution_summary??null,reference_url:String(fd.get("reference_url")??"").trim()||null,reference_note:editing?.reference_note??null,custom_data:customData,attachments,video_links:videoLinks,created_by:editing?.id?undefined:profile.id,updated_by:profile.id};
      const result=editing?await supabase.from("content_items").update(payload).eq("id",editing.id).select("*").single():await supabase.from("content_items").insert(payload).select("*").single();
      if(result.error){if(uploaded.length)await supabase.storage.from("knowledge-attachments").remove(uploaded.map(file=>file.path));throw result.error;}
      if(activeIsAnnouncement)await assignSigners("content",result.data.id,parseSignerIds(fd));
      if(sourceShots?.removedPaths.length)await supabase.storage.from("knowledge-attachments").remove(sourceShots.removedPaths);
      setNotice(webpageFetchWarning?`內容已儲存，但${webpageFetchWarning}`:editing&&targetModule!==activeModule?`內容已儲存，並移到「${menuItems.find(x=>systemModules.find(m=>m.module_key===targetModule)?.id===x.module_id)?.label??moduleTitleByKey(targetModule)}」。`:"內容已儲存");setShowForm(false);setEditing(null);await loadContent();
    }catch(error){setNotice(errorText(error));}finally{setBusy(false);}
  }

  async function rollbackAudit(log:any){
    const table=log.target_table;
    const supported=["content_items","supervisor_announcements","system_modules","system_menu_items","system_custom_fields","role_permissions"].includes(table)||(table==="user_preferences"&&log.changed_by===profile?.id);
    if(!supported||!["insert","update","delete"].includes(log.action)){setNotice("此類操作目前不支援直接回溯（帳號異動僅記錄、不回溯）。");return;}
    if(!confirm("確定將此筆資料回復到操作前的狀態？系統會保留新的回溯紀錄。"))return;
    const key=table==="user_preferences"?"user_id":"id";
    const scoped=(query:any)=>{
      if(table==="role_permissions"){const [role,...rest]=String(log.target_id).split(":");return query.eq("role",role).eq("module",rest.join(":"));}
      return query.eq(key,log.target_id);
    };
    let result:any;
    if(log.action==="insert"){
      result=await scoped(supabase.from(table).delete());
    }else if(log.action==="update"){
      if(!log.before_json){setNotice("找不到操作前資料，無法回溯。");return;}
      const restore={...log.before_json};
      if(table!=="role_permissions")delete restore[key];
      delete restore.created_at;delete restore.updated_at;
      result=await scoped(supabase.from(table).update(restore));
    }else{
      if(!log.before_json){setNotice("找不到刪除前資料，無法還原。");return;}
      result=await supabase.from(table).insert(log.before_json);
    }
    if(result.error){setNotice(errorText(result.error));return;}
    setNotice("資料已回復，新的異動已寫入操作紀錄。");
    await loadAuditLogs();
    await loadSystemModules().catch(()=>undefined);
    if(tab==="supervisor"||tab==="dashboard"||tab==="favorites"||activeModule)await loadContent();
  }

  async function deleteContent(item:Content){
    if(!confirm("確定刪除此內容？主管可於操作紀錄回溯還原。"))return;
    const {error}=await supabase.from(tab==="supervisor"?"supervisor_announcements":"content_items").delete().eq("id",item.id);
    if(error){setNotice(errorText(error));return;}
    const allFiles=[...(item.attachments??[]),...(item.source_screenshots??[])];if(allFiles.length){const {error:storageError}=await supabase.storage.from("knowledge-attachments").remove(allFiles.map(file=>file.path));if(storageError)setNotice(`內容已刪除，但部分附件未能清除：${storageError.message}`);else setNotice("內容與附件已刪除");}else setNotice("已刪除");
    await loadContent();
  }

  async function createAccount(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setAccountError("");const fd=new FormData(e.currentTarget);const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"create_user",username:fd.get("username"),password:fd.get("password"),chinese_name:fd.get("chinese_name"),english_name:fd.get("english_name"),role:fd.get("role"),department_id:fd.get("role")==="director"?null:fd.get("department_id")}});setBusy(false);if(error||data?.error){setAccountError(await functionErrorText(error,data));return;}setNotice("帳號已建立");setAccountForm(false);await loadAccounts();}
  async function changeStatus(a:Profile){const status=a.status==="active"?"disabled":"active";if(status==="disabled"&&a.id===profile?.id){setNotice("不能停用自己的帳號。");return;}if(a.role==="director"&&profile?.role!=="director"){setNotice("處長帳號只有處長本人可以停用或恢復。");return;}if(!confirm(status==="disabled"?`確定停用「${a.chinese_name}(${a.english_name})」？停用後他就無法登入系統，他發過的文章和簽名都還在。之後可以恢復，或再按「移除」把帳號刪掉。`:`確定恢復「${a.chinese_name}(${a.english_name})」？恢復後他可以用原帳號密碼登入。`))return;const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"set_status",profile_id:a.id,status}});setNotice(error?.message??data?.error??"帳號狀態已更新");await loadAccounts();if(!error&&!data?.error&&a.id===profile?.id&&status==="disabled")await signOut();}
  async function submitResetPassword(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!resetAccount)return;const fd=new FormData(e.currentTarget);const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"reset_password",profile_id:resetAccount.id,password:fd.get("password")}});setNotice(error?.message??data?.error??"密碼已重設");if(!error&&!data?.error)setResetAccount(null);}
  async function submitEditAccount(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!editingAccount)return;const fd=new FormData(e.currentTarget);const role=String(fd.get("role"));const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"update_user",profile_id:editingAccount.id,username:fd.get("username"),chinese_name:fd.get("chinese_name"),english_name:fd.get("english_name"),role,department_id:role==="director"?null:fd.get("department_id")}});setNotice(error?.message??data?.error??"帳號資料已更新");if(!error&&!data?.error){const self=editingAccount.id===profile?.id;setEditingAccount(null);if(self){await loadProfile(user);setTab("dashboard");}else await loadAccounts();}}
  async function removeAccount(a:Profile){if(a.id===profile?.id){setNotice("不能移除自己的帳號。");return;}if(a.role==="director"&&profile?.role!=="director"){setNotice("處長帳號只有處長本人可以移除。");return;}if(a.status!=="disabled"){setNotice("要先停用帳號，才能移除。請先按「停用」。");return;}if(!confirm(`確定移除「${a.chinese_name}(${a.english_name})」的帳號？\n\n移除後：登入帳號真的刪掉、不能再登入，帳號管理裡也不會再看到他。\n他發過的文章、填過的內容、簽過的名都會保留，署名顯示他的姓名，不會顯示登入帳號。\n\n這個動作不能復原，要他回來需要重新建立帳號。`))return;const {data,error}=await supabase.functions.invoke("manage-users",{body:{action:"delete_account",profile_id:a.id}});if(error||data?.error){setNotice(await functionErrorText(error,data));return;}setNotice(`「${a.chinese_name}(${a.english_name})」帳號已移除，歷史文章與簽名保留。`);await loadAccounts();}

  if(!isSupabaseConfigured)return <div className="setup-screen"><div className="login-card"><img className="brand-icon" src={BRAND_ICON} alt="K區寶典" /><h1>K區寶典</h1><p>尚未設定 Supabase 環境變數。</p><p>請在 Cloudflare Pages 設定 VITE_SUPABASE_URL 與 VITE_SUPABASE_ANON_KEY，然後重新部署。</p></div></div>;
  if(loading)return <div className="loading-screen">正在載入工作中心…</div>;
  if(!session)return <div className="setup-screen"><form className="login-card" onSubmit={signIn}><img className="brand-icon" src={BRAND_ICON} alt="K區寶典" /><p className="eyebrow">K區寶典</p><h1>登入工作中心</h1><p className="muted">使用帳號與密碼登入</p><label><span>帳號<Req/></span><input name="username" type="text" autoComplete="username" placeholder="公司帳號" required /></label><label><span>密碼<Req/></span><input name="password" type="password" placeholder="請輸入密碼" required /></label><button className="primary full" disabled={busy}>{busy?"登入中…":"登入"}</button>{notice&&<p className="notice">{notice}</p>}</form></div>;
  if(!profile)return <div className="setup-screen"><div className="login-card"><img className="brand-icon" src={BRAND_ICON} alt="K區寶典" /><h1>無法進入工作中心</h1><p className="muted">此帳號尚未建立公司資料或已停用，請聯絡主管處理。</p>{notice&&<p className="notice">{notice}</p>}<button className="ghost full" onClick={signOut}>登出</button></div></div>;

  const iconMap:Record<string,typeof Folder>={...Object.fromEntries(iconChoices.map(c=>[c.name,c.Icon])),...Object.fromEntries(Object.entries(legacyIconFallback).map(([oldName,newName])=>[oldName,iconChoices.find(c=>c.name===newName)?.Icon??Folder]))};
  const visibleMenuItems=menuItems.filter(m=>m.is_enabled&&m.visibility_roles.includes(profile.role)&&(!m.module_id||systemModules.some(mod=>mod.id===m.module_id&&mod.is_enabled)));
  const visibleMenuIds=new Set(visibleMenuItems.map(m=>m.id));
  const menuChildren=(parentId:string|null)=>visibleMenuItems.filter(m=>((m.parent_id&&visibleMenuIds.has(m.parent_id))?m.parent_id:null)===parentId).sort((a,b)=>a.sort_order-b.sort_order||a.label.localeCompare(b.label));
  const openMenuItem=(item:MenuItem)=>{
    const isGroup=!item.module_id&&!builtinRoutes[item.route_key];
    if(isGroup){setExpandedMenus(prev=>({...prev,[item.id]:!(prev[item.id]??menuChildren(item.id).some(c=>c.route_key===tab))}));return;}
    setTab(item.route_key);setMobileNav(false);
  };
  const renderMenu=(parentId:string|null,depth:number,seen:Set<string>=new Set()):ReactNode=>depth>10?null:menuChildren(parentId).filter(item=>!seen.has(item.id)).map(item=>{
    const Icon=iconMap[item.icon]??Folder;
    const children=menuChildren(item.id).filter(c=>!seen.has(c.id)&&c.id!==item.id);
    const hasActiveChild=(()=>{const visited=new Set<string>(seen);const walk=(pid:string):boolean=>menuChildren(pid).some(c=>{if(visited.has(c.id))return false;visited.add(c.id);return c.route_key===tab||walk(c.id);});return walk(item.id);})();
    const expanded=expandedMenus[item.id]??hasActiveChild;
    return <div key={item.id}>
      <div className="nav-row" style={{paddingLeft:depth*16}}>
        <button className={`${tab===item.route_key?"nav-item active":hasActiveChild?"nav-item parent-active":"nav-item"}${dragOverMenuId===item.id||dragMenuHint?.id===item.id&&dragMenuHint.mode==="inside"?" nav-drop-target":""}${dragMenuHint?.id===item.id&&dragMenuHint.mode==="before"?" nav-drag-before":""}${dragMenuHint?.id===item.id&&dragMenuHint.mode==="after"?" nav-drag-after":""}${dragMenu?.id===item.id?" nav-dragging":""}`} title={canDragMenu(item)?"按住拖曳排順序；拖到某區域中間放開可放入成為支線":""} draggable={canDragMenu(item)} onDragStart={e=>{if(!canDragMenu(item))return;setDragMenu(item);e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain","menu:"+item.id);}catch{}}} onDragEnd={()=>{setDragMenu(null);setDragMenuHint(null);setDragRootHint(false);}} onClick={()=>openMenuItem(item)} onDragOver={e=>{if(dragMenu){const mode=menuDropMode(dragMenu,item,e);if(mode){e.preventDefault();e.dataTransfer.dropEffect="move";setDragMenuHint({id:item.id,mode});}else if(dragMenuHint?.id===item.id)setDragMenuHint(null);}else if(canDropOnMenu(item)){e.preventDefault();e.dataTransfer.dropEffect="move";setDragOverMenuId(item.id);}}} onDragLeave={()=>{if(dragOverMenuId===item.id)setDragOverMenuId(null);if(dragMenuHint?.id===item.id)setDragMenuHint(null);}} onDrop={e=>{e.preventDefault();if(dragMenu)dropMenuOnTarget(item);else dropContentOnMenu(item);}}><Icon size={18}/><span>{item.label}</span>{tab===item.route_key&&<ChevronRight size={15}/>}</button>
        {children.length>0&&<button className={expanded?"nav-toggle expanded":"nav-toggle"} aria-label={expanded?"收合子選單":"展開子選單"} onClick={()=>setExpandedMenus(prev=>({...prev,[item.id]:!expanded}))}><ChevronRight size={16} strokeWidth={2.2}/></button>}
      </div>
      {expanded&&children.length>0&&renderMenu(item.id,depth+1,new Set([...seen,item.id]))}
    </div>;
  });
  const fallbackNav:[Tab,string,typeof LayoutDashboard][]=[["dashboard","總覽",LayoutDashboard],...systemModules.filter(m=>m.is_enabled).map(m=>[m.module_key,m.title,iconMap[m.icon]??Folder] as [Tab,string,typeof LayoutDashboard]),...(isManager?[["supervisor","主管公告區",Shield],["accounts","帳號管理",Users],["audit","操作紀錄",Activity],["system","系統控制台",Settings]] as [Tab,string,typeof LayoutDashboard][]:[]),["favorites","我的收藏",Bookmark],["settings","個人設定",Settings]];
  const currentLabel=menuItems.find(m=>m.route_key===tab)?.label??builtinRoutes[tab]??systemModules.find(m=>m.module_key===tab)?.title??tab;
  return <div className={`${dark?"app dark":"app light"} grid-${grid}`} style={{"--font-scale":fontScale} as CSSProperties}>
    <VersionUpdateNotice/>
    <aside className={mobileNav?"sidebar open":"sidebar"}><div className="brand"><img className="brand-icon small" src={BRAND_ICON} alt="K區寶典" /><div><strong>K區寶典</strong></div><button className="icon-btn mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">工作中心</div>
      {dragMenu&&!isSystemPageMenu(dragMenu)&&(dragMenu.parent_id??null)!==null&&<div className={dragRootHint?"nav-root-drop active":"nav-root-drop"} onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect="move";setDragRootHint(true);setDragMenuHint(null);}} onDragLeave={()=>setDragRootHint(false)} onDrop={e=>{e.preventDefault();const dragged=dragMenu;setDragMenu(null);setDragMenuHint(null);setDragRootHint(false);if(dragged)applyMenuDrop(dragged,null,null);}}>拖到這裡放開，拉回最上層</div>}
      <nav>{menuItems.length>0?renderMenu(null,0):fallbackNav.map(([key,label,Icon])=><button key={key} className={tab===key?"nav-item active":"nav-item"} onClick={()=>{setTab(key);setMobileNav(false);}}><Icon size={18}/><span>{label}</span>{tab===key&&<ChevronRight size={15}/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="user-chip"><div className="avatar">{profile.chinese_name.slice(0,1)}</div><div className="user-meta"><strong>{profile.chinese_name}({profile.english_name})</strong><span>{roleLabels[profile.role]} · {profile.department_id?deptLabels[profile.department_id]:"業務處"}</span></div></div><button className="nav-item" onClick={signOut}><LogOut size={18}/>登出</button></div>
    </aside>
    <main className="main"><header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileNav(true)}><Menu size={20}/></button><div className="crumb">K區寶典 <span>/</span> {currentLabel}</div>{(tab==="dashboard"||activeModule||["supervisor","favorites","accounts","directory"].includes(tab))&&<div className="top-actions">{tab==="dashboard"&&<div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋標題、內容、標籤…" /></div>}{["supervisor","favorites","accounts","directory"].includes(tab)&&<div className="searchbox"><Search size={16}/><input value={areaQuery} onChange={e=>setAreaQuery(e.target.value)} placeholder={tab==="accounts"?"搜尋帳號（姓名、登入帳號）…":tab==="directory"?"搜尋姓名、組別、電話…":`搜尋${currentLabel}…`} /></div>}{tab!=="directory"&&<select className="filter-select" aria-label="部門" value={filterDepartment} onChange={e=>setFilterDepartment(e.target.value)}>{Object.entries(deptLabels).map(([v,l])=><option key={v} value={v}>{v==="dept_k"?"K區（全部部門）":l}</option>)}</select>}</div>}</header>
      <div className="page">
        {notice&&<div className="notice-bar">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
        {tab==="dashboard"&&<><div className="page-heading"><div><h1>近期工作摘要</h1><p className="muted">近 3 天新增的公告、會議紀錄與其他區域內容，點標題打開閱讀。</p></div></div>
        {query?<section className="section summary-section"><div className="section-title"><div><h2>全部區域搜尋結果</h2><p className="muted">「{query}」共 {visibleRows.length} 筆（涵蓋所有可讀區域與自訂欄位）</p></div></div>{visibleRows.length?<div className="summary-list">{visibleRows.map(summaryRow)}</div>:<p className="muted summary-empty">找不到符合的內容。</p>}</section>
        :<><div className="summary-counts"><div className="summary-count"><strong>{recentAnnounce.length}</strong><span>近 3 天新增公告</span></div><div className="summary-count"><strong>{recentMeeting.length}</strong><span>近 3 天新增會議紀錄</span></div><div className="summary-count"><strong>{recentOther.length}</strong><span>近 3 天其他區域新增</span></div></div>
        <section className="section summary-section"><div className="section-title"><div><h2>公告與會議紀錄</h2><p className="muted">近 3 天最新 5 件，點卡片打開閱讀</p></div></div>{recentAnnounceMeeting.length?<div className="summary-card-grid">{recentAnnounceMeeting.map(summaryCard)}</div>:<p className="muted summary-empty">近 3 天沒有新增公告或會議紀錄。</p>}</section>
        <section className="section summary-section"><div className="section-title"><div><h2>其他區域新增</h2><p className="muted">新人教學、SOP、常用檔案與自訂區域，近 3 天最新 5 件，點卡片打開閱讀</p></div></div>{recentOtherTop.length?<div className="summary-card-grid">{recentOtherTop.map(summaryCard)}</div>:<p className="muted summary-empty">近 3 天沒有其他新增。</p>}</section></>}</>}
        {activeModule&&activeModuleObj&&<><div className="page-heading"><div><p className="eyebrow">{activeModuleObj.module_key.toUpperCase()}</p><h1>{menuItems.find(m=>m.route_key===activeModule)?.label??activeModuleObj.title}</h1><p className="muted">{activeModuleObj.description||"依部門分類瀏覽與搜尋內容。"}</p></div>{activePageConfig.allowCreate&&permissionFor(activeModule).can_create&&<button className="primary" onClick={()=>{setEditing(null);setShowForm(true);}}><Plus size={17}/> {activeModule==="links"?"新增連結":"新增內容"}</button>}</div>
        {activePageConfig.showSearch&&<div className="module-search"><Search size={16}/><input value={localQuery} onChange={e=>setLocalQuery(e.target.value)} placeholder={`搜尋${activeModuleObj.title}（含自訂欄位）…`} /></div>}
        {activePageConfig.layout==="steps"
          ?<OnboardingView items={visibleRows} canEdit={item=>activePageConfig.allowEdit&&canEditContent(item)} canDelete={item=>activePageConfig.allowDelete&&canDeleteContent(item)} onEdit={item=>{setEditing(item);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpenAttachment={openAttachment} fieldLabels={customFieldLabels} signatures={signatures} profileId={profile.id} onSign={signContent} dragPropsFor={dragPropsFor} onStepDrop={applyStepDrop}/>
          :activePageConfig.layout==="table"
          ?<ContentTable items={sortPersonal(visibleRows)} cardPrefs={cardPrefs} onSetCardColor={(item,color)=>saveCardPref(item,{color})} onTogglePin={item=>saveCardPref(item,{pinned:!cardPrefs[item.id]?.pinned})} onReorder={(dragged,target,before,list)=>reorderCard(dragged,target,before,list,true)} columns={activePageConfig.columns} fields={activeFields} canEdit={item=>activePageConfig.allowEdit&&canEditContent(item)} canDelete={item=>activePageConfig.allowDelete&&canDeleteContent(item)} onEdit={item=>{setEditing(item);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} onOpen={setReadingItem} signatures={signatures} dragPropsFor={dragPropsFor}/>
          :<ContentList items={sortCards(visibleRows)} canEdit={item=>activePageConfig.allowEdit&&canEditContent(item)} canDelete={item=>activePageConfig.allowDelete&&canDeleteContent(item)} onEdit={item=>{setEditing(item);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} cardPrefs={cardPrefs} onOpenCard={setReadingItem} onSetCardColor={(item,color)=>saveCardPref(item,{color})} onToggleCardPin={item=>saveCardPref(item,{pinned:!cardPrefs[item.id]?.pinned})} onMoveCard={moveCard} onReorder={(dragged,target,before,list)=>reorderCard(dragged,target,before,list,true)} signatures={signatures} profileId={profile.id} onSign={signContent} dragPropsFor={dragPropsFor}/>}</>}
        {tab==="directory"&&<><div className="page-heading"><div><p className="eyebrow">TEAM DIRECTORY</p><h1>{currentLabel}</h1><p className="muted">所有同仁的通訊與基本資料。{isManager?"處長與經理可以新增、修改所有人，按住卡片拖曳可以排順序。":"你可以新增或修改自己的資料，其他同仁的資料只能看。"}</p></div>{(isManager||!myContact)&&<button className="primary" onClick={()=>openContactForm(isManager?null:(myContact??null))}><Plus size={17}/> 新增聯絡人</button>}</div>
        <div className="directory-toolbar"><strong>{contacts.length} 位聯絡人</strong><select aria-label="組別篩選" value={contactGroupFilter} onChange={e=>setContactGroupFilter(e.target.value)}><option value="">全部組別</option>{[...new Set(contacts.map(c=>c.group_name.trim()||"未分組"))].map(g=><option key={g} value={g}>{g}</option>)}</select></div>
        {(()=>{const q=areaQuery.trim().toLowerCase();const shown=contacts.filter(c=>(!contactGroupFilter||(c.group_name.trim()||"未分組")===contactGroupFilter)&&(!q||[c.chinese_name,c.english_name,c.group_name,c.phone].join(" ").toLowerCase().includes(q)));
        return shown.length?<div className="directory-grid">{shown.map((c,i)=><article key={c.id} className={`directory-card${dragContact?.id===c.id?" dragging":""}`} draggable={!!isManager} title={isManager?"按住拖曳排順序":""} onDragStart={e=>{if(!isManager)return;setDragContact(c);e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain","contact:"+c.id);}catch{}}} onDragEnd={()=>setDragContact(null)} onDragOver={e=>{if(dragContact&&dragContact.id!==c.id){e.preventDefault();e.dataTransfer.dropEffect="move";}}} onDrop={e=>{e.preventDefault();dropContactOn(c);}}>
          <div className="directory-card-top"><span className="dept-tag">{c.group_name.trim()||"未分組"}</span><span className="directory-index">{String(i+1).padStart(2,"0")}</span></div>
          <div className="directory-person"><ContactPhoto path={c.photo_path} name={c.chinese_name}/><div><strong>{c.chinese_name}</strong>{c.english_name&&<span>{c.english_name}</span>}</div></div>
          <div className="directory-lines">
            {c.phone&&<span>電話　{c.phone}</span>}
            {c.birthday_month&&c.birthday_day&&<span>生日　{String(c.birthday_month).padStart(2,"0")}/{String(c.birthday_day).padStart(2,"0")}</span>}
            {c.hire_date&&<span>到職　{c.hire_date.replaceAll("-","/")}</span>}
            {!c.phone&&!c.birthday_month&&!c.hire_date&&<span className="muted">尚未填寫通訊資料</span>}
          </div>
          {(canEditContact(c))&&<div className="card-actions"><button type="button" onClick={()=>openContactForm(c)}>編輯資料</button>{isManager&&<button type="button" className="danger-text" onClick={()=>deleteContact(c)}>刪除</button>}</div>}
        </article>)}</div>:<div className="empty"><Users size={26}/><strong>{contacts.length?"找不到符合的聯絡人":"通訊錄還沒有資料"}</strong><span>{contacts.length?"換個關鍵字或組別再試試。":isManager?"按右上角「新增聯絡人」建立第一筆。":"按右上角「新增聯絡人」填寫你自己的資料。"}</span></div>;})()}
        </>}
        {tab==="supervisor"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">MANAGEMENT ONLY</p><h1>主管公告區</h1><p className="muted">僅處長與經理可以存取。</p></div><button className="primary" onClick={()=>{setEditing(null);setShowSupervisorForm(true);}}><Plus size={17}/> 新增主管公告</button></div><ContentList items={sortCards(visibleRows)} canEdit={canEditContent} canDelete={canDeleteContent} onEdit={item=>{setEditing(item);setShowSupervisorForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} cardPrefs={cardPrefs} onOpenCard={setReadingItem} onSetCardColor={(item,color)=>saveCardPref(item,{color})} onToggleCardPin={item=>saveCardPref(item,{pinned:!cardPrefs[item.id]?.pinned})} onMoveCard={moveCard} onReorder={(dragged,target,before,list)=>reorderCard(dragged,target,before,list,true)} signatures={signatures} profileId={profile.id} onSign={signContent}/></>}
        {tab==="favorites"&&<><div className="page-heading"><div><p className="eyebrow">BOOKMARKS</p><h1>我的收藏</h1><p className="muted">只顯示自己收藏的內容。</p></div></div><ContentList items={sortCards(visibleRows)} canEdit={canEditContent} canDelete={canDeleteContent} onEdit={item=>{setEditing(item);setTab(item.module as Tab);setShowForm(true);}} onDelete={deleteContent} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} cardPrefs={cardPrefs} onOpenCard={setReadingItem} onSetCardColor={(item,color)=>saveCardPref(item,{color})} onToggleCardPin={item=>saveCardPref(item,{pinned:!cardPrefs[item.id]?.pinned})} onMoveCard={moveCard} onReorder={(dragged,target,before,list)=>reorderCard(dragged,target,before,list,true)} signatures={signatures} profileId={profile.id} onSign={signContent}/></>}
        {tab==="accounts"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">ACCESS CONTROL</p><h1>帳號管理</h1><p className="muted">建立、調整、停用、恢復及移除系統帳號。停用後不能登入；移除會真的刪掉登入帳號，但他發過的文章與簽名保留。</p></div><button className="primary" onClick={()=>setAccountForm(true)}><Plus size={17}/> 新增帳號</button></div><div className="table-wrap"><table><thead><tr><th>同仁</th><th>登入帳號</th><th>部門</th><th>職務</th><th>狀態</th><th>管理</th></tr></thead><tbody>{filteredAccounts.map(a=><tr key={a.id}><td><strong>{a.chinese_name}({a.english_name})</strong></td><td>{a.username}</td><td>{a.department_id?deptLabels[a.department_id]:"業務處"}</td><td>{roleLabels[a.role]}</td><td><span className={a.status==="active"?"status active":"status disabled"}>{a.status==="active"?"啟用":"停用"}</span></td><td><div className="row-actions"><button onClick={()=>setEditingAccount(a)}>編輯</button><button onClick={()=>setResetAccount(a)}>重設密碼</button>{a.status==="disabled"?<button className="danger-text" title="真的刪掉登入帳號，歷史文章與簽名保留" onClick={()=>removeAccount(a)}>移除</button>:<button disabled title="要先停用帳號，才能移除">移除</button>}<button onClick={()=>changeStatus(a)}>{a.status==="active"?"停用":"恢復"}</button></div></td></tr>)}</tbody></table></div></>}
        {tab==="audit"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">AUDIT TRAIL</p><h1>操作紀錄</h1><p className="muted">操作紀錄保留最近 1000 筆，超過會自動清除最舊的（帳號異動也一併計算），畫面先顯示最近 100 筆。內容、主管公告、區域、權限與本人偏好可回溯；帳號異動僅記錄、不回溯。</p></div><button className="ghost" onClick={()=>loadAuditLogs()}>重新整理</button></div><div className="table-wrap"><table><thead><tr><th>時間</th><th>操作</th><th>資料表</th><th>目標 ID</th><th>操作者 ID</th><th>變更內容</th><th>回溯</th></tr></thead><tbody>{auditLogs.map(log=><tr key={log.id}><td>{new Date(log.changed_at).toLocaleString("zh-TW")}</td><td>{log.action}</td><td>{log.target_table}</td><td>{log.target_id}</td><td>{log.changed_by??"系統"}</td><td><details><summary>檢視</summary><pre className="audit-json">{JSON.stringify({before:log.before_json,after:log.after_json},null,2)}</pre></details></td><td>{(["content_items","supervisor_announcements","system_modules","system_menu_items","system_custom_fields","role_permissions"].includes(log.target_table)||(log.target_table==="user_preferences"&&log.changed_by===profile.id))&&["insert","update","delete"].includes(log.action)?<button className="danger-text" onClick={()=>rollbackAudit(log)}>回復</button>:<span className="muted">—</span>}</td></tr>)}</tbody></table></div></>}
        {tab==="system"&&isManager&&<><div className="page-heading"><div><p className="eyebrow">SYSTEM BUILDER</p><h1>系統控制台</h1><p className="muted">左邊區域、頁面版型、自訂欄位與權限都在這裡調整，改完立即生效，所有人看到的都是最新版，不用找 AI 改程式。</p></div></div>

        <div className="section console-section"><button type="button" className="console-toggle" aria-expanded={consoleOpen==="create"} onClick={()=>setConsoleOpen(consoleOpen==="create"?null:"create")}><span><strong>新增區域</strong><small>左邊想多一個區域或群組標題時用這個，建立時順便設定權限</small></span>{consoleOpen==="create"?<ChevronDown size={20}/>:<ChevronRight size={20}/>}</button>{consoleOpen==="create"&&<div className="panel"><p className="muted">左邊想多一個區域就在這裡建，只要填名稱，系統代碼自動產生不用管。可以選「放內容的區域」（點進去可以放資料）或「只是群組標題」（自己沒內容，專門把支線收在一起，例如「處班表」底下收一部、二部班表）。建好自動出現在左邊，建立時就把權限設定好；之後要調整，到下方「調整區域」選那個區域再改。</p>
          <form className="form-grid" onSubmit={createSystemModule}>
            <label>區域名稱<Req/><input value={moduleTitle} onChange={e=>setModuleTitle(e.target.value)} placeholder="例如：報價管理" required/></label>
            <label>這是什麼<Req/><select value={areaType} onChange={e=>setAreaType(e.target.value as "content"|"group")}><option value="content">放內容的區域（點進去可以放資料）</option><option value="group">只是群組標題（收支線用，自己沒內容）</option></select></label>
            <label>放在哪裡<Req/><select value={moduleParentId} onChange={e=>setModuleParentId(e.target.value)}>
              <option value="">最上層（左邊直接顯示）</option>
              {menuParentOptions().map(o=><option key={o.id} value={o.id}>放在「{o.label.trim().replace(/^└ /,"")}」底下（支線）</option>)}
            </select></label>
            {areaType==="content"&&<label>內容格式<Req/><select value={moduleContentFormat} onChange={e=>setModuleContentFormat(e.target.value as "general"|"announcement")}><option value="general">一般（有內容積木）</option><option value="announcement">公告會議型（沒有積木，有公告來源與來源截圖）</option></select></label>}
            {areaType==="content"&&<label>頁面版型<Req/><select value={moduleLayout} onChange={e=>setModuleLayout(e.target.value as PageConfig["layout"])}><option value="cards">卡片</option><option value="table">表格</option><option value="steps">步驟導覽</option></select></label>}
            <label>步驟排序（數字越小越上面）<input type="number" step="1" value={moduleSortOrder} onChange={e=>setModuleSortOrder(e.target.value)} placeholder="不填自動排在最後"/></label>
            <div className="wide icon-picker-field"><span>圖示（點選圖案）</span><IconPicker value={moduleIcon} onChange={setModuleIcon}/></div>
            {areaType==="content"&&<label className="wide">區域說明<input value={moduleDescription} onChange={e=>setModuleDescription(e.target.value)} placeholder="一句話說明這個區域是放什麼的（可不填）"/></label>}
            <div className="wide"><PermPicker value={newAreaPerms} onChange={setNewAreaPerms} contentPerms={areaType==="content"}/></div>
            <button className="primary" type="submit" disabled={busy||!moduleTitle.trim()}><Plus size={16}/>{areaType==="group"?"建立群組標題":"建立區域並加入左邊"}</button>
          </form>
        </div>}</div>

        <div className="section console-section"><button type="button" className="console-toggle" aria-expanded={consoleOpen==="adjust"} onClick={()=>setConsoleOpen(consoleOpen==="adjust"?null:"adjust")}><span><strong>調整區域</strong><small>改已經建好的區域：名稱、圖示、位置、版型、權限、顯示或隱藏、排序</small></span>{consoleOpen==="adjust"?<ChevronDown size={20}/>:<ChevronRight size={20}/>}</button>{consoleOpen==="adjust"&&<><div className="section-title"><div><h2>調整區域</h2><p className="muted">先選要調整的區域，再改下面的細項；改好按「確定修改」才會送出，按「取消」就不異動。名稱、圖示、位置、內容格式、頁面版型、權限、顯示或隱藏、排序都在這裡。</p></div></div>
          <label>選擇要調整的區域<Req/><select value={selectedAdjustId} onChange={e=>setSelectedAdjustId(e.target.value)}>
            {(()=>{const opts:ReactNode[]=[];const walk=(parentId:string|null,depth:number,seen:Set<string>)=>{sortedMenuSiblings(parentId).filter(i=>!seen.has(i.id)).forEach(i=>{const mod=i.module_id?systemModules.find(m=>m.id===i.module_id):undefined;const kind=mod?(mod.is_system||coreModuleKeys.includes(mod.module_key)?"內建區域":"內容區域"):builtinRoutes[i.route_key]?"系統頁面":"群組標題";opts.push(<option key={i.id} value={i.id}>{"　".repeat(depth)}{depth?"└ ":""}{i.label}（{kind}{i.is_enabled?"":"・已隱藏"}）</option>);walk(i.id,depth+1,new Set([...seen,i.id]));});};walk(null,0,new Set());
            systemModules.filter(m=>m.is_enabled&&!menuItems.some(x=>x.module_id===m.id)).forEach(m=>opts.push(<option key={"orphan-"+m.id} value={"orphan:"+m.id}>{m.title}（內容區域・左邊沒有入口）</option>));
            return opts;})()}
          </select></label>
          {adjustDraft&&(adjustItem||adjustOrphanModule)?<div className="panel config-panel">
            <h2>{adjustDraft.label||"（未命名）"}<span className="muted">　{adjustIsBuiltinPage?"系統頁面":adjustIsCore?"內建區域":adjustDraft.areaType==="group"?"群組標題":"內容區域"}{adjustOrphanModule?"・左邊目前沒有入口":""}</span></h2>
            <div className="form-grid">
              <label>區域名稱<Req/><input value={adjustDraft.label} onChange={e=>setAdjustDraft({...adjustDraft,label:e.target.value})} required/></label>{adjustItem&&!adjustIsBuiltinPage&&!adjustIsCore&&<label>這是什麼<Req/><select value={adjustDraft.areaType} onChange={e=>setAdjustDraft({...adjustDraft,areaType:e.target.value as "content"|"group"})}><option value="content">放內容的區域（點進去可以放資料）</option><option value="group">只是群組標題（收支線用，自己沒內容）</option></select></label>}
              {adjustDraft.areaType==="content"?<label>區域說明<input value={adjustDraft.description} onChange={e=>setAdjustDraft({...adjustDraft,description:e.target.value})} placeholder="一句話說明這個區域是放什麼的（可不填）"/></label>:<div/>}
              {adjustItem&&!adjustIsBuiltinPage&&<label>放在哪裡<Req/><select value={adjustDraft.parentId} onChange={e=>setAdjustDraft({...adjustDraft,parentId:e.target.value})}><option value="">最上層（左邊直接顯示）</option>{menuParentOptions(adjustItem.id).map(o=><option key={o.id} value={o.id}>放在「{o.label.trim().replace(/^└ /,"")}」底下（支線）</option>)}</select></label>}
              {adjustIsBuiltinPage&&<p className="muted">系統頁面固定在最上層，不能搬成支線，也不能刪除，只能隱藏。</p>}
              {adjustDraft.areaType==="content"&&<label>內容格式<Req/><select value={adjustDraft.page.content_format} onChange={e=>setAdjustDraft({...adjustDraft,page:{...adjustDraft.page,content_format:e.target.value as PageConfig["content_format"]}})}><option value="general">一般（有內容積木）</option><option value="announcement">公告會議型（沒有積木，有公告來源與來源截圖）</option></select></label>}
              {adjustDraft.areaType==="content"&&<label>頁面版型<Req/><select value={adjustDraft.page.layout} onChange={e=>setAdjustDraft({...adjustDraft,page:{...adjustDraft.page,layout:e.target.value as PageConfig["layout"]}})}><option value="cards">卡片</option><option value="table">表格</option><option value="steps">步驟導覽</option></select></label>}
              <div className="wide icon-picker-field"><span>圖示（點選圖案）</span><IconPicker value={adjustDraft.icon} onChange={name=>setAdjustDraft({...adjustDraft,icon:name})}/></div>
              <div className="wide"><PermPicker value={adjustDraft.perms} onChange={v=>setAdjustDraft({...adjustDraft,perms:v})} contentPerms={adjustDraft.areaType==="content"}/></div>
              {adjustModule&&adjustDraft.areaType==="content"&&<div className="check-group"><span>按鈕與搜尋</span>
                <label className="check-label"><input type="checkbox" checked={adjustDraft.page.showSearch} onChange={e=>setAdjustDraft({...adjustDraft,page:{...adjustDraft.page,showSearch:e.target.checked}})}/> 顯示這個區域的搜尋框</label>
                <label className="check-label"><input type="checkbox" checked={adjustDraft.page.allowCreate} onChange={e=>setAdjustDraft({...adjustDraft,page:{...adjustDraft.page,allowCreate:e.target.checked}})}/> 允許新增</label>
                <label className="check-label"><input type="checkbox" checked={adjustDraft.page.allowEdit} onChange={e=>setAdjustDraft({...adjustDraft,page:{...adjustDraft.page,allowEdit:e.target.checked}})}/> 允許編輯</label>
                <label className="check-label"><input type="checkbox" checked={adjustDraft.page.allowDelete} onChange={e=>setAdjustDraft({...adjustDraft,page:{...adjustDraft.page,allowDelete:e.target.checked}})}/> 允許刪除</label>
              </div>}
              {adjustModule&&adjustDraft.areaType==="content"&&<div className="check-group wide"><span>表格欄位（卡片版型則決定顯示哪些自訂欄位；未勾選任何欄位時自動顯示預設欄位與全部自訂欄位）</span>
                {Object.entries(builtinColumns).map(([key,label])=><label key={key} className="check-label"><input type="checkbox" checked={adjustDraft.page.columns.includes(key)} onChange={e=>setAdjustDraft({...adjustDraft,page:{...adjustDraft.page,columns:e.target.checked?[...adjustDraft.page.columns,key]:adjustDraft.page.columns.filter(c=>c!==key)}})}/> {label}</label>)}
                {configFields.map(f=><label key={f.id} className="check-label"><input type="checkbox" checked={adjustDraft.page.columns.includes(f.field_key)} onChange={e=>setAdjustDraft({...adjustDraft,page:{...adjustDraft.page,columns:e.target.checked?[...adjustDraft.page.columns,f.field_key]:adjustDraft.page.columns.filter(c=>c!==f.field_key)}})}/> {f.label}（{f.field_key}）</label>)}
              </div>}
              <label className="check-label"><input type="checkbox" checked={adjustDraft.visible} onChange={e=>setAdjustDraft({...adjustDraft,visible:e.target.checked})}/> 顯示在左邊（取消勾選就是隱藏，資料都還在）</label>
              <label>步驟排序（數字越小越上面）<input type="number" step="1" value={adjustDraft.sortOrder} onChange={e=>setAdjustDraft({...adjustDraft,sortOrder:Number(e.target.value)})}/></label>
            </div>
            <div className="modal-actions adjust-actions">
              <span className="adjust-delete">{adjustIsBuiltinPage||adjustIsCore?<span className="muted">系統內建，不能刪除，只能隱藏</span>:adjustIsGroup&&adjustItem?<button type="button" className="danger-text" onClick={()=>deleteGroupTitle(adjustItem)}>刪除標題</button>:adjustModule?<button type="button" className="danger-text" onClick={()=>openDeleteModule(adjustModule)}>刪除這個區域</button>:null}
              {adjustOrphanModule&&<button type="button" className="ghost" onClick={()=>restoreOrphanModule(adjustOrphanModule)}>加回左邊</button>}</span>
              <button type="button" className="ghost" disabled={busy} onClick={()=>{setAdjustDraft(buildAdjustDraft());setNotice("已取消，這次修改沒有送出。");}}>取消（不異動）</button>
              <button type="button" className="primary" disabled={busy||!adjustDraft.label.trim()} onClick={saveAdjust}>{busy?"送出中…":"確定修改（送出）"}</button>
            </div>
          </div>:<p className="muted">左邊目前沒有任何區域，請用上面「新增區域」建立。</p>}</>}</div>
        <div className="section console-section"><button type="button" className="console-toggle" aria-expanded={consoleOpen==="fields"} onClick={()=>setConsoleOpen(consoleOpen==="fields"?null:"fields")}><span><strong>自訂欄位管理</strong><small>幫某個區域的新增內容表單多加欄位，例如客戶姓名、報價金額</small></span>{consoleOpen==="fields"?<ChevronDown size={20}/>:<ChevronRight size={20}/>}</button>{consoleOpen==="fields"&&<><div className="section-title"><div><h2>自訂欄位管理（在某個區域的新增內容表單多加欄位）</h2><p className="muted">欄位會自動出現在「{configModule?.title??""}」的新增／編輯表單裡，每筆內容填的值會存起來。自訂欄位按自己的按鈕立即儲存，不用按上方「確定修改」。</p></div></div>
          <label>要幫哪個區域加欄位<Req/><select value={configModuleId??""} onChange={e=>setFieldModuleId(e.target.value)}>{systemModules.map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label>
          <form className="form-grid" onSubmit={saveCustomField}>
            <label>欄位名稱<Req/><input value={fieldLabel} onChange={e=>setFieldLabel(e.target.value)} required placeholder="例如：客戶姓名"/></label>
            <label>欄位代碼<Req/><input value={fieldKey} onChange={e=>setFieldKey(e.target.value)} required placeholder="例如：customer_name"/></label>
            <label>欄位類型<Req/><select value={fieldType} onChange={e=>setFieldType(e.target.value as CustomField["field_type"])}><option value="text">文字</option><option value="textarea">多行文字</option><option value="number">數字</option><option value="date">日期</option><option value="select">下拉選項</option><option value="checkbox">勾選</option><option value="url">網址</option></select></label>
            {fieldType==="select"&&<label className="wide">選項（每行一個）<Req/><textarea required rows={4} value={fieldOptions} onChange={e=>setFieldOptions(e.target.value)}/></label>}
            <label className="check-label"><input type="checkbox" checked={fieldRequired} onChange={e=>setFieldRequired(e.target.checked)}/> 必填</label>
            <button className="primary" type="submit" disabled={busy||!fieldLabel.trim()||!fieldKey.trim()}>{editingFieldId?"儲存欄位修改":"新增欄位"}</button>
            {editingFieldId&&<button type="button" className="ghost" onClick={()=>{setEditingFieldId(null);setFieldLabel("");setFieldKey("");setFieldOptions("");setFieldRequired(false);setFieldType("text");}}>取消編輯</button>}
          </form>
          <div className="table-wrap"><table><thead><tr><th>欄位名稱</th><th>代碼</th><th>類型</th><th>必填</th><th>排序</th><th>啟用</th><th>管理</th></tr></thead><tbody>
            {configFields.map(f=><tr key={f.id}><td>{f.label}</td><td>{f.field_key}</td><td>{f.field_type}</td><td><input type="checkbox" checked={f.is_required} onChange={e=>updateCustomField(f.id,{is_required:e.target.checked})}/></td><td><input type="number" value={f.sort_order} onChange={e=>setCustomFields(prev=>prev.map(x=>x.id===f.id?{...x,sort_order:Number(e.target.value)}:x))} onBlur={e=>updateCustomField(f.id,{sort_order:Number(e.target.value)})}/></td><td><input type="checkbox" checked={f.is_enabled} onChange={e=>updateCustomField(f.id,{is_enabled:e.target.checked})}/></td><td><div className="row-actions"><button type="button" onClick={()=>{setEditingFieldId(f.id);setFieldLabel(f.label);setFieldKey(f.field_key);setFieldType(f.field_type);setFieldOptions((f.options??[]).join("\n"));setFieldRequired(f.is_required);}}>編輯</button><button type="button" className="danger-text" onClick={()=>deleteCustomField(f)}>刪除</button></div></td></tr>)}
          </tbody></table>{configFields.length===0&&<p className="muted">目前模組尚無自訂欄位。</p>}</div>
        </>}</div>
        </>}
 {tab==="settings"&&<><div className="page-heading"><div><p className="eyebrow">PREFERENCES</p><h1>個人設定</h1><p className="muted">設定只會套用於目前帳號。</p></div></div><div className="settings-grid"><div className="panel"><h2>顯示主題</h2><p className="muted">選擇工作中心的顯示方式。</p><div className="choice-row"><button className={!dark?"choice selected":"choice"} onClick={()=>{setDark(false);savePreferences({theme:"light"});}}><Sun/> 白底主題</button><button className={dark?"choice selected":"choice"} onClick={()=>{setDark(true);savePreferences({theme:"dark"});}}><Moon/> 黑底主題</button></div></div><div className="panel"><h2>全域字體大小</h2><p className="muted">調整 html 根字級，全站文字等比例縮放。</p><input type="range" min="0.8" max="1.4" step="0.05" value={fontScale} onChange={e=>setFontScale(Number(e.target.value))} onMouseUp={()=>savePreferences({font_scale:fontScale})} onTouchEnd={()=>savePreferences({font_scale:fontScale})} onBlur={()=>savePreferences({font_scale:fontScale})}/><strong>{Math.round(fontScale*100)}%</strong></div><div className="panel"><h2>資訊卡片密度</h2><p className="muted">設定卡片排列密度。</p><select value={grid} onChange={e=>{setGrid(e.target.value);savePreferences({card_grid:e.target.value});}}>{["2x2","3x3","4x4","5x5"].map(v=><option key={v}>{v}</option>)}</select></div><div className="panel"><h2>帳號資訊</h2><p>{profile.chinese_name}({profile.english_name})</p><p className="muted">登入帳號：{profile.username}</p><span className="status active">帳號啟用中</span></div>{isManager&&<div className="panel"><h2>附件儲存空間</h2>{storageReady===null?<p className="muted">檢查中…</p>:storageReady?<><span className="status active">附件儲存空間已啟用，上傳檔案可正常使用</span><p className="muted">允許圖片、PDF、Office 文件與文字檔，單檔上限 10 MB。不允許 MP3／MP4。</p></>:<><p className="muted">尚未啟用。啟用後才能上傳圖片、PDF、Office 文件與文字檔，單檔上限 10 MB。不允許 MP3／MP4。</p><button className="primary" onClick={setupAttachmentStorage} disabled={storageSetupBusy}>{storageSetupBusy?"設定中…":"初始化附件儲存空間"}</button></>}</div>}</div></>}
        {tab==="pricing"&&<Pricing isManager={!!isManager} profileId={profile.id} setNotice={setNotice}/>}
        {!activeModule&&tab!=="directory"&&tab!=="pricing"&&!builtinRoutes[tab]&&<div className="empty"><CircleHelp size={26}/><strong>此選單尚未連結功能</strong><span>這是群組標題，自己沒有內容。請點它旁邊的箭頭展開支線，或請主管在系統控制台的「新增區域」把支線建在它底下。</span></div>}
        {!isManager&&["supervisor","accounts","audit","system"].includes(tab)&&<div className="empty"><Shield size={26}/><strong>此頁面僅限處長與經理</strong><span>如需存取請聯絡主管調整選單可見角色與權限。</span></div>}
      </div>
    </main>

    {showSummary&&summaryReady&&<div className="modal-backdrop" onClick={closeSummary}><div className="modal summary-modal" onClick={e=>e.stopPropagation()}>
      <div className="modal-head"><div><p className="eyebrow">ONE CLASS</p><h2>今日工作摘要</h2><p className="muted">先確認近 3 天新增的重要資訊，再開始工作。</p></div><button type="button" className="icon-btn" title="關閉" aria-label="關閉" onClick={closeSummary}><X/></button></div>
      <div className="summary-counts"><div className="summary-count"><strong>{summaryCounts.announce}</strong><span>近 3 天新增公告</span></div><div className="summary-count"><strong>{summaryCounts.meeting}</strong><span>近 3 天新增會議紀錄</span></div><div className="summary-count"><strong>{summaryCounts.other}</strong><span>近 3 天其他新增</span></div></div>
      <h3 className="summary-subtitle">公告與會議紀錄（最新 5 件）</h3>
      {summaryAnnounceMeeting.length?<div className="summary-list">{summaryAnnounceMeeting.map(summaryRow)}</div>:<p className="muted summary-empty">近 3 天沒有新增公告或會議紀錄。</p>}
      <h3 className="summary-subtitle">其他區域新增（最新 5 件）</h3>
      {summaryOther.length?<div className="summary-list">{summaryOther.map(summaryRow)}</div>:<p className="muted summary-empty">近 3 天沒有其他新增。</p>}
      <div className="reading-actions"><span className="muted">摘要一天只自動顯示一次，也可在總覽手動打開。</span><button type="button" className="primary" onClick={closeSummary}>進入系統</button></div>
    </div></div>}
    {readingItem&&<div className="modal-backdrop" onClick={()=>setReadingItem(null)}><div className="modal reading-modal" onClick={e=>e.stopPropagation()} style={cardColorHex(cardPrefs[readingItem.id]?.color)?{border:`3px solid ${cardColorHex(cardPrefs[readingItem.id]?.color)}`}:undefined}>
      <div className="modal-head"><div className="content-meta"><span className="dept-tag">{isMeeting(readingItem)?"會議紀錄":moduleTitleByKey(readingItem.module)}</span>{cardPrefs[readingItem.id]?.pinned&&<span className="pinned"><Pin size={11}/> 已釘選</span>}</div><button type="button" className="icon-btn" title="關閉" aria-label="關閉" onClick={()=>setReadingItem(null)}><X/></button></div>
      <h2 className="reading-title">{readingItem.title}</h2>
      <p className="reading-meta">{deptLabels[readingItem.department_id]??"主管區"} · {statusLabel(effectiveStatus(readingItem))}{isAnnouncementLike(readingItem)?(readingItem.status==="expired"?"（手動標記，保留查詢）":"（依日期自動判斷）"):""} · 建立 {new Date(readingItem.created_at).toLocaleString("zh-TW",{year:"numeric",month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})}{readingItem.created_by_name?` · 建立者 ${readingItem.created_by_name}`:""}</p>
      {(readingItem.meeting_date||isAnnouncementLike(readingItem)||readingItem.step_code||readingItem.version||readingItem.stage||readingItem.effective_date)&&<div className="reading-info">
        {readingItem.meeting_date&&<p><span>會議日期</span>{readingItem.meeting_date}</p>}
        {isAnnouncementLike(readingItem)&&<p><span>公告期間</span>{dateModeLabel(readingItem.start_date_mode,readingItem.start_date)} ～ {dateModeLabel(readingItem.end_date_mode,readingItem.end_date)}{!readingItem.end_date&&readingItem.end_date_mode!=="tbd"?"（一直持續）":""}</p>}
        {readingItem.step_code&&<p><span>步驟</span>{readingItem.step_code}</p>}
        {readingItem.version&&<p><span>版本</span>{readingItem.version}</p>}
        {readingItem.stage&&<p><span>適用階段</span>{readingItem.stage}</p>}
        {readingItem.effective_date&&<p><span>生效日期</span>{readingItem.effective_date}</p>}
      </div>}
      {isAnnouncementLike(readingItem)&&(sourceLabel(readingItem)||(readingItem.source_screenshots??[]).length>0)&&<div className="reading-source"><h3>公告來源</h3>{sourceLabel(readingItem)&&<p><span className="source-tag">來源：{sourceLabel(readingItem)}</span></p>}{(readingItem.source_screenshots??[]).length>0&&<><p className="muted">來源截圖（原始公告擷取圖，點圖片看大圖）</p><div className="source-screenshot-list">{(readingItem.source_screenshots??[]).map(file=><SourceScreenshotView key={file.path} file={file} onOpen={openAttachment}/>)}</div></>}</div>}
      <ContentSections item={readingItem} onOpenAttachment={openAttachment} variant="reading"/>
      {readingItem.custom_data&&Object.entries(readingItem.custom_data).filter(([k])=>!k.startsWith("__")).length>0&&<div className="reading-info">{Object.entries(readingItem.custom_data).filter(([k])=>!k.startsWith("__")).map(([key,value])=><p key={key}><span>{customFieldLabels[`${readingItem.module}:${key}`]??key}</span>{formatCustomValue(value)}</p>)}</div>}
      {readingItem.reference_url&&<div className="reading-attach"><h3>連結</h3>{<div className="reading-link-row"><a className="primary reading-link" href={readingItem.reference_url} target="_blank" rel="noreferrer"><ExternalLink size={15}/>{readingItem.module==="links"?"開啟連結（新分頁）":"開啟外部參考資料"}</a><span className="reading-url">{readingItem.reference_url}</span></div>}</div>}
            {(readingItem.tags??[]).length>0&&<div className="tag-row reading-tags">{(readingItem.tags??[]).map(t=><span key={t}>#{t}</span>)}</div>}
      {isAnnouncementLike(readingItem)&&(signatures[signerKey(readingItem)]??[]).length>0&&<SignaturePanel signers={signatures[signerKey(readingItem)]} profileId={profile.id} onSign={()=>signContent(readingItem)} detailed/>}
      <div className="reading-actions">
        {readingItem.module!=="supervisor"&&<button type="button" className="ghost" onClick={()=>toggleBookmark(readingItem)}><Star size={15} fill={bookmarkedIds.includes(readingItem.id)?"currentColor":"none"}/>{bookmarkedIds.includes(readingItem.id)?"取消收藏":"收藏"}</button>}
        <button type="button" className="ghost" onClick={()=>saveCardPref(readingItem,{pinned:!cardPrefs[readingItem.id]?.pinned})}><Pin size={15} fill={cardPrefs[readingItem.id]?.pinned?"currentColor":"none"}/>{cardPrefs[readingItem.id]?.pinned?"取消釘選":"釘選"}</button>
        {canEditContent(readingItem)&&<button type="button" className="ghost" onClick={()=>{const item=readingItem;setReadingItem(null);setEditing(item);if(item.module==="supervisor")setShowSupervisorForm(true);else{setTab(item.module as Tab);setShowForm(true);}}}><Pencil size={15}/>編輯</button>}
        {canDeleteContent(readingItem)&&<button type="button" className="ghost danger-text" onClick={async()=>{const item=readingItem;await deleteContent(item);setReadingItem(null);}}><Trash2 size={15}/>刪除</button>}
        <button type="button" className="primary" onClick={()=>setReadingItem(null)}>關閉</button>
      </div>
    </div></div>}
    {showContactForm&&<div className="modal-backdrop"><form className="modal" onSubmit={saveContact}><div className="modal-head"><h2>{editingContact?"編輯聯絡人":"新增聯絡人"}</h2><button type="button" className="icon-btn" onClick={()=>setShowContactForm(false)}><X/></button></div>
      <div className="contact-photo-field"><span>個人照片</span><div className="contact-photo-row">{contactPhotoPreview?<img className="contact-photo-preview" src={contactPhotoPreview} alt="個人照片預覽"/>:editingContact?.photo_path&&!contactPhotoRemoved?<ContactPhoto path={editingContact.photo_path} name={editingContact.chinese_name} large/>:<span className="contact-photo-placeholder">{(editingContact?.chinese_name??profile.chinese_name).slice(0,1)}</span>}<label className="ghost contact-photo-btn">上傳照片<input name="photo" type="file" accept="image/*" hidden onChange={e=>{const f=e.target.files?.[0];if(f){setContactPhotoPreview(URL.createObjectURL(f));setContactPhotoRemoved(false);}}}/></label>{(editingContact?.photo_path||contactPhotoPreview)&&<button type="button" className="ghost" onClick={()=>{setContactPhotoPreview(null);setContactPhotoRemoved(true);}}>移除照片</button>}</div><span className="muted tiny">支援常見圖片格式，單張照片上限 10 MB。想要清楚請上傳手機原圖，不要用截圖或已被壓縮的小圖；舊照片本身解析度低的話，重新上傳原圖才會變清楚。</span></div>
      {isManager&&<label>綁定帳號（這筆資料是哪位同仁的，綁好後他自己也能改）<select name="profile_id" defaultValue={editingContact?.profile_id??""}><option value="">不綁定（只有處長與經理能改）</option>{[...employees,...(profile.role==="director"?[{id:profile.id,chinese_name:profile.chinese_name,english_name:profile.english_name,department_id:profile.department_id,role:profile.role}]:[])].map(emp=><option key={emp.id} value={emp.id}>{emp.chinese_name}({emp.english_name}){emp.department_id?`・${deptLabels[emp.department_id]??""}`:"・業務處"}</option>)}</select></label>}
      <div className="form-grid">
      <label>組別<input name="group_name" placeholder="例如：業務一部" defaultValue={editingContact?.group_name??(profile.department_id?deptLabels[profile.department_id]:"")}/></label>
      <label>中文名字<Req/><input name="chinese_name" required defaultValue={editingContact?.chinese_name??(isManager?"":profile.chinese_name)}/></label>
      <label>英文名字<input name="english_name" defaultValue={editingContact?.english_name??(isManager?"":profile.english_name)}/></label>
      <label>手機號碼<input name="phone" type="tel" placeholder="例如：0912345678" defaultValue={editingContact?.phone??""}/></label>
      <label>生日（月／日）<span className="date-field-row"><select name="birthday_month" aria-label="生日月份" defaultValue={editingContact?.birthday_month??""}><option value="">月</option>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{i+1} 月</option>)}</select><select name="birthday_day" aria-label="生日日期" defaultValue={editingContact?.birthday_day??""}><option value="">日</option>{Array.from({length:31},(_,i)=><option key={i+1} value={i+1}>{i+1} 日</option>)}</select></span><span className="muted tiny">只記錄月／日，不需要輸入出生年份。</span></label>
      <div className="field-label">到職時間<DatePickerField name="hire_date" ariaLabel="到職時間" defaultValue={editingContact?.hire_date??""}/><span className="muted tiny">填寫正式到職日期。</span></div>
      </div>
      <div className="modal-actions"><button type="button" className="ghost" disabled={busy} onClick={()=>setShowContactForm(false)}>取消</button><button className="primary" disabled={busy}>{busy?"儲存中…請稍候，不要重複點":"儲存"}</button></div></form></div>}
    {showForm&&activeModule&&<div className="modal-backdrop"><form className="modal" onSubmit={saveContent}><div className="modal-head"><h2>{editing?"編輯內容":"新增內容"}</h2><button type="button" className="icon-btn" onClick={()=>setShowForm(false)}><X/></button></div><label>標題<Req/><input name="title" required defaultValue={editing?.title}/></label>{editing&&<label>移到哪個區域（拖不準時在這裡選，儲存後就移過去）<select name="move_to_module" defaultValue={editing.module}>{systemModules.filter(m=>m.is_enabled&&m.module_key!=="directory"&&m.module_key!=="pricing"&&permissionFor(m.module_key).can_update).map(m=><option key={m.id} value={m.module_key}>{menuItems.find(x=>x.module_id===m.id)?.label??m.title}{m.module_key===editing.module?"（目前在這裡）":""}</option>)}{isManager&&menuItems.filter(x=>!x.module_id&&!builtinRoutes[x.route_key]).map(x=><option key={x.id} value={"group:"+x.id}>{x.label}（群組標題，選了會變成放內容的區域）</option>)}</select></label>}<label>部門<Req/><span className="muted tiny">公共資源（不屬於某個部門、大家都要看）選 K區；各部門視角都看得到 K區資料。</span><select name="department_id" defaultValue={editing?.department_id??profile.department_id??(profile.role==="director"?"dept_k":"dept_1")}>{(isManager?Object.entries(deptLabels):Object.entries(deptLabels).filter(([v])=>v===profile.department_id)).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label>{(activeModule==="onboarding"||activePageConfig.layout==="steps")&&<><label>步驟排序（數字越小越上面，編號 01、02…系統自動產生）<input name="sort_order" type="number" min="1" step="1" defaultValue={editing?.sort_order??1}/></label><label>放在哪個步驟底下（父層／子層）<select name="parent_step_id" defaultValue={editing?getParentStepId(editing)??"":""}><option value="">最上層（不放在任何步驟底下）</option>{buildStepTree(rows.filter(r=>r.module===activeModule)).filter(n=>n.item.id!==editing?.id&&!(editing&&stepDescendantIds(rows,editing.id).has(n.item.id))).map(n=><option key={n.item.id} value={n.item.id}>{"　".repeat(n.depth)}{n.number} {n.item.title}</option>)}</select><span className="muted tiny">選了就會變成那一步驟的子步驟，左邊步驟導覽會縮排顯示，編號像 01.1、01.2。</span></label></>}{activeModule==="sop"&&<><label>版本號<input name="version" placeholder="例如：v1.0" defaultValue={editing?.version??""}/></label><div className="field-label">生效日期<DatePickerField name="effective_date" ariaLabel="生效日期" defaultValue={editing?.effective_date??""}/></div><label>適用階段<input name="stage" placeholder="例如：成交 30 天內／網訊工單" defaultValue={editing?.stage??""}/></label></>}{activeIsAnnouncement?<AnnouncementFormBody editing={editing} employees={employees} signerIds={(editing?(signatures[signerKey(editing)]??[]):[]).map(x=>x.profile_id).filter((x):x is string=>!!x)} customFieldsNode={activeFields.map(field=><label key={field.id}>{field.label}{field.is_required?<Req/>:null}{field.field_type==="textarea"?<textarea name={"custom_"+field.field_key} rows={3} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>:field.field_type==="select"?<select name={"custom_"+field.field_key} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}><option value="">請選擇</option>{field.options.map(option=><option key={option} value={option}>{option}</option>)}</select>:field.field_type==="checkbox"?<input name={"custom_"+field.field_key} type="checkbox" required={field.is_required} defaultChecked={Boolean(editing?.custom_data?.[field.field_key])}/>:field.field_type==="date"?<DatePickerField name={"custom_"+field.field_key} ariaLabel={field.label} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>:<input name={"custom_"+field.field_key} type={field.field_type==="number"?"number":field.field_type==="url"?"url":"text"} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>}</label>)}/>:<><SectionOrderFields key={(editing?.id??"new")+activeModule} editing={editing}>{{text:<label>內容摘要／純文字<textarea name="content" rows={4} defaultValue={editing?.content??""}/></label>,blocks:<BlockEditor initialValue={editing?.blocks??[]} hideTitle/>,webpages:<WebpageImportFields editing={editing} hideTitle/>,videos:<VideoLinksFields editing={editing} hideTitle/>,attachments:<AttachmentGroupsFields editing={editing} hideTitle/>}}</SectionOrderFields>{activeFields.map(field=><label key={field.id}>{field.label}{field.is_required?<Req/>:null}{field.field_type==="textarea"?<textarea name={"custom_"+field.field_key} rows={3} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>:field.field_type==="select"?<select name={"custom_"+field.field_key} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}><option value="">請選擇</option>{field.options.map(option=><option key={option} value={option}>{option}</option>)}</select>:field.field_type==="checkbox"?<input name={"custom_"+field.field_key} type="checkbox" required={field.is_required} defaultChecked={Boolean(editing?.custom_data?.[field.field_key])}/>:field.field_type==="date"?<DatePickerField name={"custom_"+field.field_key} ariaLabel={field.label} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>:<input name={"custom_"+field.field_key} type={field.field_type==="number"?"number":field.field_type==="url"?"url":"text"} required={field.is_required} defaultValue={String(editing?.custom_data?.[field.field_key]??"")}/>}</label>)}<CollapsibleField title="連結網址（貼 Google 試算表／表單或任何網址；沒有就留空）" filled={!!editing?.reference_url}><label>連結網址<input name="reference_url" type="url" placeholder="https://…" defaultValue={editing?.reference_url??""}/></label></CollapsibleField><CollapsibleField title="標籤" filled={(editing?.tags??[]).length>0}><label className="tags-field">標籤（以逗號分隔）<input name="tags" defaultValue={editing?.tags?.join(", ")}/></label></CollapsibleField></>}<label>狀態<Req/>{activeIsAnnouncement?<><select name="status" defaultValue={editing?.status==="expired"?"expired":"auto"}><option value="auto">依日期自動判斷（尚未開始／進行中／已過期）</option><option value="expired">已過期（手動標記，保留查詢）</option></select><span className="muted tiny">選「已過期」後不管日期怎麼設定都顯示已過期，資料保留不會被刪，搜尋打「已過期」就找得到；要恢復就改回「依日期自動判斷」。</span></>:<select name="status" defaultValue={editing?.status??"ongoing"}><option value="ongoing">進行中</option><option value="upcoming">尚未開始</option><option value="expired">已過期</option></select>}</label><label className="check-label"><input type="checkbox" name="is_pinned" defaultChecked={editing?.is_pinned}/> 置頂</label><div className="modal-actions"><button type="button" className="ghost" disabled={busy} onClick={()=>setShowForm(false)}>取消</button><button className="primary" disabled={busy}>{busy?"儲存中…上傳檔案請稍候，不要重複點":"儲存"}</button></div></form></div>}
    {showSupervisorForm&&tab==="supervisor"&&<div className="modal-backdrop"><form className="modal" onSubmit={saveSupervisor}><div className="modal-head"><h2>{editing?"編輯主管公告":"新增主管公告"}</h2><button type="button" className="icon-btn" onClick={()=>setShowSupervisorForm(false)}><X/></button></div><label>標題<Req/><input name="title" required defaultValue={editing?.title}/></label><label>部門<Req/><span className="muted tiny">公共資源（不屬於某個部門、大家都要看）選 K區；各部門視角都看得到 K區資料。</span><select name="department_id" defaultValue={editing?.department_id??profile.department_id??(profile.role==="director"?"dept_k":"dept_1")}>{Object.entries(deptLabels).map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label><AnnouncementFormBody editing={editing} employees={employees} signerIds={(editing?(signatures[signerKey(editing)]??[]):[]).map(x=>x.profile_id).filter((x):x is string=>!!x)}/><label>狀態<Req/><select name="status" defaultValue={editing?.status==="expired"?"expired":"auto"}><option value="auto">依日期自動判斷（尚未開始／進行中／已過期）</option><option value="expired">已過期（手動標記，保留查詢）</option></select><span className="muted tiny">選「已過期」後不管日期怎麼設定都顯示已過期，資料保留不會被刪，搜尋打「已過期」就找得到；要恢復就改回「依日期自動判斷」。</span></label><label className="check-label"><input type="checkbox" name="is_pinned" defaultChecked={editing?.is_pinned}/> 置頂</label><div className="modal-actions"><button type="button" className="ghost" disabled={busy} onClick={()=>setShowSupervisorForm(false)}>取消</button><button className="primary" disabled={busy}>{busy?"儲存中…上傳檔案請稍候，不要重複點":"儲存"}</button></div></form></div>}
    {deleteModuleTarget&&<div className="modal-backdrop"><div className="modal"><div className="modal-head"><h2>真的刪除「{deleteModuleTarget.module.title}」？</h2><button type="button" className="icon-btn" onClick={()=>setDeleteModuleTarget(null)}><X/></button></div><p className="muted">這是永久刪除，刪了就救不回來。會一併刪除：裡面 {deleteModuleTarget.contentCount} 筆內容、{deleteModuleTarget.fieldCount} 個自訂欄位、這個區域的權限設定、左邊 {deleteModuleTarget.menuCount} 個入口{deleteModuleTarget.childMenuCount?`和它底下 ${deleteModuleTarget.childMenuCount} 個支線入口`:""}。刪除紀錄會留在「操作紀錄」裡。如果只是暫時不想看到，取消後在「調整區域」取消勾選「顯示在左邊」隱藏就好。</p><label>請輸入區域名稱「{deleteModuleTarget.module.title}」確認刪除<Req/><input value={deleteModuleConfirmName} onChange={e=>setDeleteModuleConfirmName(e.target.value)} placeholder={deleteModuleTarget.module.title}/></label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setDeleteModuleTarget(null)}>取消</button><button type="button" className="primary danger-btn" disabled={busy||deleteModuleConfirmName.trim()!==deleteModuleTarget.module.title} onClick={confirmDeleteModule}>永久刪除</button></div></div></div>}
    {accountForm&&<div className="modal-backdrop"><form className="modal" onSubmit={createAccount}><div className="modal-head"><h2>建立同仁帳號</h2><button type="button" className="icon-btn" onClick={()=>setAccountForm(false)}><X/></button></div><label>登入帳號（英文字母與數字）<Req/><input name="username" pattern="[A-Za-z0-9]+" autoComplete="off" required/></label><label>初始密碼（至少 6 碼）<Req/><input name="password" type="password" minLength={6} required/></label><label>中文姓名<Req/><input name="chinese_name" required/></label><label>英文姓名<Req/><input name="english_name" required/></label><label>職務<Req/><select name="role" value={accountRole} onChange={e=>setAccountRole(e.target.value)}><option value="business">業務</option><option value="sdr">SDR</option><option value="manager">經理</option><option value="director">處長</option></select></label>{accountRole==="director"?<label>部門<input value="業務處（處長不隸屬單一部門）" disabled readOnly/></label>:<label>部門<Req/><span className="muted tiny">公共資源（不屬於某個部門、大家都要看）選 K區；各部門視角都看得到 K區資料。</span><select name="department_id"><option value="dept_1">業務一部</option><option value="dept_2">業務二部</option><option value="dept_6">業務六部</option></select></label>}{accountError&&<p className="notice">{accountError}</p>}<div className="modal-actions"><button type="button" className="ghost" onClick={()=>setAccountForm(false)}>取消</button><button className="primary" disabled={busy}>{busy?"建立中…請稍候":"建立帳號"}</button></div></form></div>}
    {editingAccount&&<div className="modal-backdrop"><form className="modal" onSubmit={submitEditAccount}><div className="modal-head"><h2>編輯帳號</h2><button type="button" className="icon-btn" onClick={()=>setEditingAccount(null)}><X/></button></div><label>登入帳號（英文字母與數字）<Req/><input name="username" pattern="[A-Za-z0-9]+" defaultValue={editingAccount.username} required/></label><label>中文姓名<Req/><input name="chinese_name" defaultValue={editingAccount.chinese_name} required/></label><label>英文姓名<Req/><input name="english_name" defaultValue={editingAccount.english_name} required/></label><label>職務<Req/><select name="role" defaultValue={editingAccount.role}><option value="business">業務</option><option value="sdr">SDR</option><option value="manager">經理</option><option value="director">處長</option></select></label><label>部門<Req/><span className="muted tiny">公共資源（不屬於某個部門、大家都要看）選 K區；各部門視角都看得到 K區資料。</span><select name="department_id" defaultValue={editingAccount.department_id??"dept_1"}><option value="dept_1">業務一部</option><option value="dept_2">業務二部</option><option value="dept_6">業務六部</option></select></label><p className="muted tiny">處長帳號會自動設定為不隸屬單一部門。</p><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setEditingAccount(null)}>取消</button><button className="primary" disabled={busy}>儲存</button></div></form></div>}
    {resetAccount&&<div className="modal-backdrop"><form className="modal" onSubmit={submitResetPassword}><div className="modal-head"><h2>重設密碼</h2><button type="button" className="icon-btn" onClick={()=>setResetAccount(null)}><X/></button></div><p className="muted">{resetAccount.chinese_name}({resetAccount.english_name})</p><label>新密碼（至少 6 碼）<Req/><input name="password" type="password" minLength={6} autoComplete="new-password" required/></label><div className="modal-actions"><button type="button" className="ghost" onClick={()=>setResetAccount(null)}>取消</button><button className="primary" disabled={busy}>重設密碼</button></div></form></div>}
  </div>;
}

function AttachmentItem({file,onOpen}:{file:Attachment;onOpen:(file:Attachment)=>void}){
  const [previewUrl,setPreviewUrl]=useState("");
  const kind=attachmentKind(file);
  const [htmlText,setHtmlText]=useState("");
  useEffect(()=>{
    if(kind==="webpage"){let active=true;supabase.storage.from("knowledge-attachments").createSignedUrl(file.path,600).then(async({data,error})=>{if(!active||error||!data)return;try{const r=await fetch(data.signedUrl);if(active&&r.ok)setHtmlText(await r.text());}catch{}});return()=>{active=false;};}
    if(kind!=="image"&&kind!=="pdf")return;
    let active=true;
    supabase.storage.from("knowledge-attachments").createSignedUrl(file.path,600).then(({data,error})=>{if(active&&!error&&data)setPreviewUrl(data.signedUrl);});
    return()=>{active=false;};
  },[file.path,kind]);
  if(kind==="webpage")return <div className="attachment-card wide"><div className="attachment-meta"><strong title={file.name}>{file.name}</strong><span>網頁 · {formatFileSize(file.size)} · 在下方直接檢視，可放大、全螢幕</span></div>{htmlText?<WebpageViewer webpage={(()=>{const m=htmlText.match(/https:\/\/(?:www\.)?canva\.com\/design\/[^\s"'<>]+/i);const cu=m?m[0].replace(/&amp;/g,"&"):undefined;return cu&&canvaEmbedUrl(cu)?{kind:"url" as const,url:cu,name:"Canva 簡報"}:{kind:"html" as const,html:htmlText,name:file.name};})()} title={file.name}/>:<div className="attachment-thumb-placeholder"><Link2 size={22}/></div>}</div>;
  if(kind==="image")return <div className="attachment-card">{previewUrl?<button type="button" className="image-attachment" onClick={()=>onOpen(file)} title="點開大圖"><img src={previewUrl} alt={file.name}/></button>:<div className="attachment-thumb-placeholder"><ImageIcon size={22}/></div>}<div className="attachment-meta"><strong title={file.name}>{file.name}</strong><span>圖片 · {formatFileSize(file.size)}</span></div><button type="button" className="ghost attachment-open" onClick={()=>onOpen(file)}><ExternalLink size={14}/>看大圖</button></div>;
  if(kind==="pdf")return <div className="attachment-card wide">{previewUrl?<iframe className="pdf-preview" src={previewUrl} title={file.name}/>:<div className="attachment-thumb-placeholder"><FileText size={22}/></div>}<div className="attachment-meta"><strong title={file.name}>{file.name}</strong><span>PDF · {formatFileSize(file.size)} · 上面可以直接捲動預覽</span></div><button type="button" className="ghost attachment-open" onClick={()=>onOpen(file)}><ExternalLink size={14}/>另開分頁看 PDF</button></div>;
  return <div className="attachment-card"><div className="attachment-thumb-placeholder"><AttachmentKindIcon file={file} size={24}/></div><div className="attachment-meta"><strong title={file.name}>{file.name}</strong><span>{attachmentKindLabel[kind]} · {formatFileSize(file.size)} · 瀏覽器不能直接預覽，點下面下載開啟</span></div><button type="button" className="ghost attachment-open" onClick={()=>onOpen(file)}><Download size={14}/>下載／開啟</button></div>;
}


// 編輯表單五大區塊（一般型）：比照公告會議型收起式，點標題才展開、已填自動展開標「已填」；
// 按住拖曳把手（或按上下箭頭）調整呈現順序，儲存後照這個順序呈現。收起不影響儲存，內容照常送出。
// 公告會議型沒有內容積木，該區塊不顯示、順序位置保留。
function SectionOrderFields({editing,announcement,children}:{editing:Content|null;announcement?:boolean;children:Record<SectionKey,ReactNode>}){
  const [order,setOrder]=useState<SectionKey[]>(()=>editing?getSectionOrder(editing):[...defaultSectionOrder]);
  const filledMap:Record<SectionKey,boolean>={text:!!editing?.content?.trim(),blocks:(editing?.blocks??[]).length>0,webpages:!!editing&&getWebpages(editing).length>0,videos:normalizeVideoLinks(editing?.video_links).length>0,attachments:(editing?.attachments??[]).length>0};
  const [openKeys,setOpenKeys]=useState<Record<string,boolean>>(()=>Object.fromEntries(Object.entries(filledMap).filter(([,v])=>v).map(([k])=>[k,true])));
  const [dragKey,setDragKey]=useState<SectionKey|null>(null);
  const [armedKey,setArmedKey]=useState<SectionKey|null>(null);
  const [overKey,setOverKey]=useState<SectionKey|null>(null);
  const visible=order.filter(k=>!(announcement&&k==="blocks"));
  const move=(key:SectionKey,dir:number)=>{
    const vis=[...visible];const i=vis.indexOf(key);const t=i+dir;
    if(i<0||t<0||t>=vis.length)return;
    [vis[i],vis[t]]=[vis[t],vis[i]];
    setOrder(prev=>{const rest=prev.filter(k=>!vis.includes(k));const next=[...vis];rest.forEach(k=>next.splice(Math.min(prev.indexOf(k),next.length),0,k));return normalizeSectionOrder(next);});
  };
  const dropOn=(target:SectionKey,after:boolean)=>{
    if(!dragKey||dragKey===target)return;
    const vis=visible.filter(k=>k!==dragKey);
    const at=vis.indexOf(target)+(after?1:0);
    vis.splice(at,0,dragKey);
    setOrder(prev=>{const rest=prev.filter(k=>!vis.includes(k));const next=[...vis];rest.forEach(k=>next.splice(Math.min(prev.indexOf(k),next.length),0,k));return normalizeSectionOrder(next);});
  };
  return <div className="section-order-fields">
    <input type="hidden" name="section_order" value={JSON.stringify(order)}/>
    <p className="muted tiny section-order-hint">下面五個區塊先收起來，點標題才展開（已填的會自動展開）；呈現順序跟這裡一樣，按住「拖曳」把手上下拖，或按 ↑ ↓，就能調整打開內容時先看到哪一塊。</p>
    {visible.map((key,idx)=><div key={key} className={"section-order-block"+(dragKey===key?" dragging":"")+(overKey===key&&dragKey&&dragKey!==key?" drag-over":"")}
      draggable={armedKey===key}
      onDragStart={e=>{setDragKey(key);e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",key);}catch{}}}
      onDragEnd={()=>{setDragKey(null);setArmedKey(null);setOverKey(null);}}
      onDragOver={e=>{if(dragKey&&dragKey!==key){e.preventDefault();e.dataTransfer.dropEffect="move";setOverKey(key);}}}
      onDragLeave={()=>setOverKey(prev=>prev===key?null:prev)}
      onDrop={e=>{e.preventDefault();const rect=(e.currentTarget as HTMLElement).getBoundingClientRect();dropOn(key,e.clientY-rect.top>rect.height/2);setDragKey(null);setArmedKey(null);setOverKey(null);}}>
      <details className="section-collapsible" open={!!openKeys[key]} onToggle={e=>{const isOpen=(e.currentTarget as HTMLDetailsElement).open;setOpenKeys(prev=>prev[key]===isOpen?prev:{...prev,[key]:isOpen});}}>
      <summary className="section-order-bar">
        <button type="button" className="section-drag-handle" title="按住拖曳調整這個區塊的呈現順序" aria-label={`拖曳調整${sectionLabels[key]}順序`}
          onClick={e=>e.preventDefault()}
          onMouseDown={()=>setArmedKey(key)} onMouseUp={()=>setArmedKey(null)} onTouchStart={()=>setArmedKey(key)}>⠿ 拖曳</button>
        <strong>{idx+1}. {sectionLabels[key]}</strong>
        {filledMap[key]&&<span className="filled-tag">已填</span>}
        <span className="section-order-arrows">
          <button type="button" className="ghost" disabled={idx===0} onClick={e=>{e.preventDefault();move(key,-1);}} aria-label={`${sectionLabels[key]}往上移`}>↑</button>
          <button type="button" className="ghost" disabled={idx===visible.length-1} onClick={e=>{e.preventDefault();move(key,1);}} aria-label={`${sectionLabels[key]}往下移`}>↓</button>
        </span>
      </summary>
      <div className="section-collapsible-body">{children[key]}</div>
      </details>
    </div>)}
  </div>;
}

// 內容呈現五大區塊，依編輯者設定的順序顯示（沒設定就是預設順序，與編輯表單一致）。
function ContentSections({item,onOpenAttachment,variant}:{item:Content;onOpenAttachment:(file:Attachment)=>void;variant:"reading"|"step"}){
  const order=getSectionOrder(item);
  const announcement=isAnnouncementLike(item);
  const nodes:Record<SectionKey,ReactNode>={
    text:item.content?(variant==="reading"?<div className="reading-content">{item.content}</div>:<p className="content-preview">{item.content}</p>):null,
    blocks:!announcement&&item.blocks&&item.blocks.length>0?<div className={variant==="reading"?"block-preview reading-blocks":""}>{item.blocks.map(block=><section className={"block-preview-item "+block.type} key={block.id}>{block.title&&<strong>{block.title}</strong>}<p>{block.content}</p></section>)}</div>:null,
    webpages:getWebpages(item).length>0?<>{getWebpages(item).map((wp,i)=><WebpageViewer key={i} webpage={wp} index={i} title={item.title} itemId={item.module==="supervisor"?undefined:item.id}/>)}</>:null,
    videos:normalizeVideoLinks(item.video_links).length>0?<VideoLinksView links={item.video_links}/>:null,
    attachments:(item.attachments??[]).length>0?(variant==="reading"
      ?<div className="reading-attach"><h3>附件</h3><div className="attachment-list">{(item.attachments??[]).map(file=><AttachmentItem key={file.path} file={file} onOpen={onOpenAttachment}/>)}</div></div>
      :<>{(item.attachments??[]).map(file=><AttachmentItem key={file.path} file={file} onOpen={onOpenAttachment}/>)}</>):null,
  };
  return <>{order.map(key=>nodes[key]?<div key={key} className="content-section">{nodes[key]}</div>:null)}</>;
}

function OnboardingView({items,canEdit,canDelete,onEdit,onDelete,bookmarkedIds,onToggleBookmark,onOpenAttachment,fieldLabels={},signatures={},profileId,onSign,dragPropsFor,onStepDrop}:{items:Content[];canEdit:(item:Content)=>boolean;canDelete:(item:Content)=>boolean;onEdit:(item:Content)=>void;onDelete:(item:Content)=>void;bookmarkedIds:string[];onToggleBookmark:(item:Content)=>void;onOpenAttachment:(file:Attachment)=>void;fieldLabels?:Record<string,string>;signatures?:Record<string,Signer[]>;profileId?:string;onSign?:(item:Content)=>void;dragPropsFor?:(item:Content)=>Record<string,unknown>;onStepDrop?:(dragged:Content,target:Content|null,mode:"before"|"after"|"inside"|"root")=>void}){
  const tree=buildStepTree(items);
  const ordered=tree.map(n=>n.item);
  const [selectedId,setSelectedId]=useState<string|null>(ordered[0]?.id??null);
  const [collapsed,setCollapsed]=useState<Record<string,boolean>>({});
  const [dragStepId,setDragStepId]=useState<string|null>(null);
  const [dropHint,setDropHint]=useState<{id:string;mode:"before"|"after"|"inside"}|null>(null);
  const [rootHint,setRootHint]=useState(false);
  useEffect(()=>{if(!ordered.some(item=>item.id===selectedId))setSelectedId(ordered[0]?.id??null);},[items,selectedId]); // eslint-disable-line react-hooks/exhaustive-deps
  const firstStepRef=useRef(true);useEffect(()=>{if(firstStepRef.current){firstStepRef.current=false;return;}scrollPageToTop();},[selectedId]);
  const selected=ordered.find(item=>item.id===selectedId)??ordered[0];
  // 選到的步驟若在收合的父層底下，自動展開它的父層們
  useEffect(()=>{if(!selected)return;const byId=new Map(items.map(x=>[x.id,x]));let pid=getParentStepId(selected);const open:Record<string,boolean>={};let guard=0;while(pid&&byId.has(pid)&&guard++<50){open[pid]=false;pid=getParentStepId(byId.get(pid)!);}if(Object.keys(open).length)setCollapsed(prev=>({...prev,...open}));},[selectedId]); // eslint-disable-line react-hooks/exhaustive-deps
  if(!selected)return <div className="empty"><BookOpen size={26}/><strong>尚無步驟內容</strong><span>新增第一個步驟後，這裡就會顯示內容。</span></div>;
  const selectedNode=tree.find(n=>n.item.id===selected.id);
  const selectedIndex=ordered.indexOf(selected);
  const hiddenIds=new Set<string>();
  tree.forEach(n=>{if(n.parentId&&(collapsed[n.parentId]||hiddenIds.has(n.parentId)))hiddenIds.add(n.item.id);});
  const visibleNodes=tree.filter(n=>!hiddenIds.has(n.item.id));
  const dropModeFor=(e:React.DragEvent):"before"|"after"|"inside"=>{const rect=(e.currentTarget as HTMLElement).getBoundingClientRect();const ratio=rect.height?(e.clientY-rect.top)/rect.height:0.5;return ratio<0.28?"before":ratio>0.72?"after":"inside";};
  return <div className="onboarding-layout"><aside className="step-nav"><div className="step-nav-title">步驟導覽 <span>{ordered.length} 個</span></div>
    {visibleNodes.map(node=>{const item=node.item;const hint=dropHint?.id===item.id?dropHint.mode:null;return <div key={item.id} className={"step-nav-row"+(hint?` drop-${hint}`:"")} style={{marginLeft:node.depth*18}}
      onDragOver={e=>{if(dragStepId&&dragStepId!==item.id&&onStepDrop){e.preventDefault();e.dataTransfer.dropEffect="move";setDropHint({id:item.id,mode:dropModeFor(e)});}}}
      onDragLeave={()=>setDropHint(prev=>prev?.id===item.id?null:prev)}
      onDrop={e=>{e.preventDefault();const dragged=items.find(x=>x.id===dragStepId);const mode=dropHint?.id===item.id?dropHint.mode:dropModeFor(e);setDropHint(null);setDragStepId(null);if(dragged&&onStepDrop)onStepDrop(dragged,item,mode);}}>
      {node.hasChildren
        ?<button type="button" className="step-toggle" title={collapsed[item.id]?"展開子步驟":"收合子步驟"} aria-label={collapsed[item.id]?"展開子步驟":"收合子步驟"} onClick={()=>setCollapsed(prev=>({...prev,[item.id]:!prev[item.id]}))}>{collapsed[item.id]?<ChevronRight size={15}/>:<ChevronDown size={15}/>}</button>
        :<span className="step-toggle-spacer"/>}
      <button type="button" className={selected.id===item.id?"step-nav-item active":"step-nav-item"} onClick={()=>setSelectedId(item.id)}
        {...(dragPropsFor?dragPropsFor(item):{})}
        onDragStart={e=>{setDragStepId(item.id);const dp=dragPropsFor?dragPropsFor(item):{};const fn=dp.onDragStart as ((ev:React.DragEvent)=>void)|undefined;if(fn)fn(e);else{e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",item.id);}catch{}}}}
        onDragEnd={e=>{setDragStepId(null);setDropHint(null);setRootHint(false);const dp=dragPropsFor?dragPropsFor(item):{};const fn=dp.onDragEnd as ((ev:React.DragEvent)=>void)|undefined;if(fn)fn(e);}}
        title={canEdit(item)?"按住拖曳：拖到另一步驟中間放開變成它的子步驟，拖到上／下邊緣調整順序，拖到左邊其他區域移動內容":""}>
        <span className="step-number">{node.number}</span><span>{item.title}</span>
      </button>
    </div>;})}
    {dragStepId&&onStepDrop&&<div className={"step-root-drop"+(rootHint?" drag-over":"")}
      onDragOver={e=>{e.preventDefault();e.dataTransfer.dropEffect="move";setRootHint(true);}}
      onDragLeave={()=>setRootHint(false)}
      onDrop={e=>{e.preventDefault();const dragged=items.find(x=>x.id===dragStepId);setRootHint(false);setDragStepId(null);if(dragged)onStepDrop(dragged,null,"root");}}>拖到這裡放開，拉回最上層</div>}
    {canEdit(selected)&&<p className="muted tiny step-nav-hint">步驟可分父層／子層：編輯步驟選「放在哪個步驟底下」，或按住步驟拖到另一步驟中間放開。</p>}
    </aside><article className="step-detail"><div className="content-meta"><span className="dept-tag">{deptLabels[selected.department_id]}</span><span className={effectiveStatus(selected)==="ongoing"?"status active":"status"}>{statusLabel(effectiveStatus(selected))}</span><span className="muted">步驟 {selectedNode?.number??String(selectedIndex+1).padStart(2,"0")}／{ordered.length}</span></div><h2>{selected.title}</h2>{selected.summary&&<p className="summary">{selected.summary}</p>}
    <ContentSections item={selected} onOpenAttachment={onOpenAttachment} variant="step"/>
    {selected.custom_data&&Object.entries(selected.custom_data).filter(([k])=>!k.startsWith("__")).length>0&&<div className="custom-data-preview">{Object.entries(selected.custom_data).filter(([k])=>!k.startsWith("__")).map(([key,value])=><p key={key}><strong>{fieldLabels[`${selected.module}:${key}`]??key}：</strong>{formatCustomValue(value)}</p>)}</div>}
    {isAnnouncementLike(selected)&&(sourceLabel(selected)||(selected.source_screenshots??[]).length>0)&&<div className="reading-source"><h3>公告來源</h3>{sourceLabel(selected)&&<p><span className="source-tag">來源：{sourceLabel(selected)}</span></p>}{(selected.source_screenshots??[]).map(file=><SourceScreenshotView key={file.path} file={file} onOpen={onOpenAttachment}/>)}</div>}
    {selected.reference_url&&<p><a className="reference-link" href={selected.reference_url} target="_blank" rel="noreferrer">開啟外部參考資料（新分頁）</a></p>}
    <div className="tag-row">{(selected.tags??[]).map(tag=><span key={tag}>#{tag}</span>)}</div>
    {isAnnouncementLike(selected)&&(signatures[signerKey(selected)]??[]).length>0&&<SignaturePanel signers={signatures[signerKey(selected)]} profileId={profileId} onSign={onSign?()=>onSign(selected):undefined} detailed/>}
    <div className="step-detail-actions"><button className="bookmark-action" onClick={()=>onToggleBookmark(selected)}><Bookmark size={14} fill={bookmarkedIds.includes(selected.id)?"currentColor":"none"}/>{bookmarkedIds.includes(selected.id)?"已收藏":"加入收藏"}</button>{canEdit(selected)&&<button onClick={()=>onEdit(selected)}>編輯步驟</button>}{canDelete(selected)&&<button className="danger-text" onClick={()=>onDelete(selected)}>刪除步驟</button>}</div>
    <div className="step-pagination"><button className="ghost" disabled={selectedIndex===0} onClick={()=>setSelectedId(ordered[Math.max(0,selectedIndex-1)].id)}>上一步</button><button className="primary" disabled={selectedIndex===ordered.length-1} onClick={()=>setSelectedId(ordered[Math.min(ordered.length-1,selectedIndex+1)].id)}>下一步</button></div></article></div>;
}



function SignaturePanel({signers,profileId,onSign,detailed}:{signers:Signer[];profileId?:string;onSign?:()=>void;detailed?:boolean}){
  const [open,setOpen]=useState(false);
  const done=signers.filter(x=>x.signed_at).length;
  const minePending=signers.some(x=>x.profile_id===profileId&&!x.signed_at);
  const list=(showTime:boolean)=><div className="signature-list">{signers.map(x=>{
      const mine=!!profileId&&x.profile_id===profileId;
      const label=<><span className="signature-check">{x.signed_at?"✓":""}</span><span>{x.signer_name}</span><small>{x.signed_at?`已確認${showTime?" "+new Date(x.signed_at).toLocaleString("zh-TW",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):""}`:"尚未確認"}</small></>;
      return mine&&!x.signed_at&&onSign
        ?<button type="button" key={x.id} className="signature-chip mine" title="點自己的名字簽到確認（只能簽自己）" onClick={onSign}>{label}<small className="signature-action">點我確認</small></button>
        :<span key={x.id} className={x.signed_at?"signature-chip done":"signature-chip"} title={mine?"你已確認":x.signed_at?"已確認":"尚未確認"}>{label}</span>;
    })}</div>;
  // 人多（超過 5 人）只顯示簽名表按鈕，點開小畫面看全部名單，避免卡片被名字塞滿。
  if(signers.length>5){
    return <div className="signature-panel" onClick={e=>e.stopPropagation()}>
      <button type="button" className="signature-sheet-btn" onClick={()=>setOpen(true)}>
        <strong>簽名表</strong><span>已確認 {done}／{signers.length} 人{done<signers.length?`，還有 ${signers.length-done} 人尚未確認`:"，全員已確認"}</span>
        {minePending&&<small className="signature-action">你還沒確認，點開簽名</small>}
      </button>
      {open&&<div className="modal-backdrop signature-modal-backdrop" onClick={()=>setOpen(false)}>
        <div className="modal signature-modal" onClick={e=>e.stopPropagation()}>
          <div className="modal-head"><h2>簽名表</h2><button type="button" className="icon-btn" aria-label="關閉簽名表" onClick={()=>setOpen(false)}><X/></button></div>
          <p className="muted">已確認 {done}／{signers.length} 人{done<signers.length?`，還有 ${signers.length-done} 人尚未確認`:"，全員已確認"}。只能點自己的名字確認，不能幫別人代簽。</p>
          {list(true)}
          {minePending&&<p className="muted tiny">你也在簽到名單裡：看完後點你自己的名字確認。</p>}
          <div className="modal-actions"><button type="button" className="ghost" onClick={()=>setOpen(false)}>關閉</button></div>
        </div>
      </div>}
    </div>;
  }
  return <div className="signature-panel" onClick={e=>e.stopPropagation()}>
    <div className="signature-head"><strong>員工閱讀確認</strong><span>已確認 {done}／{signers.length} 人{done<signers.length?`，還有 ${signers.length-done} 人尚未確認`:"，全員已確認"}</span></div>
    {list(!!detailed)}
    {minePending&&<p className="muted tiny">你也在簽到名單裡：看完後點你自己的名字確認。</p>}
  </div>;
}


// 公告會議型新增/編輯表單主體（公告區與主管公告共用同一套順序）：
// 標題、部門在表單上方，接著內容摘要/純文字、公告來源、簽名系統、日期、標籤、
// 匯入網頁、影片連結、連結網址、上傳檔案，狀態與置頂在表單下方。
// 公告來源/簽名系統/日期/上傳檔案（連同匯入網頁/影片連結/連結網址）收起式，點標題才展開，
// 已填的自動展開並標「已填」；日期只有開始日是預設今天時不算已填、維持收起，不占版面。
// 呈現順序沿用既有設定（隱藏欄位帶回，不因表單重排被洗掉）。
function AnnouncementFormBody({editing,employees,signerIds,customFieldsNode}:{editing:Content|null;employees:Employee[];signerIds:string[];customFieldsNode?:ReactNode}){
  const dateOpen=!!editing&&(!!editing.meeting_date||!!editing.end_date||editing.end_date_mode==="tbd"||editing.start_date_mode==="none"||editing.start_date_mode==="tbd"||(!!editing.start_date&&editing.start_date!==todayKey()));
  const dateFilled=dateOpen||!!editing?.start_date;
  return <>
    <input type="hidden" name="section_order" value={JSON.stringify(editing?getSectionOrder(editing):defaultSectionOrder)}/>
    <label>內容摘要／純文字<textarea name="content" rows={4} defaultValue={editing?.content??""}/></label>
    <CollapsibleField title="公告來源" filled={!!editing&&(!!editing.source_type||(editing.source_screenshots??[]).length>0)}><SourceFields editing={editing} hideTitle/></CollapsibleField>
    <CollapsibleField title="簽名系統" filled={signerIds.length>0}><SignaturePicker employees={employees} initialIds={signerIds} hideTitle/></CollapsibleField>
    <CollapsibleField title="日期" filled={dateFilled} openOverride={dateOpen}>
      <AnnouncementDateField label="開始日期" name="start_date" editing={editing} defaultMode="date"/>
      <AnnouncementDateField label="結束日期" name="end_date" editing={editing} defaultMode="none"/>
      <span className="muted tiny">資料已經過期但要留著回頭查：到下方「狀態」選「已過期（手動標記，保留查詢）」即可，不用改日期。</span><div className="field-label">會議日期（會議紀錄適用）<DatePickerField name="meeting_date" ariaLabel="會議日期" defaultValue={editing?.meeting_date??""}/></div>
    </CollapsibleField>
    <label className="tags-field">標籤（以逗號分隔）<input name="tags" defaultValue={editing?.tags?.join(", ")}/></label>
    {customFieldsNode}
    <CollapsibleField title="匯入網頁（AI 做好的網頁放這裡）" filled={!!editing&&getWebpages(editing).length>0}><WebpageImportFields editing={editing} hideTitle/></CollapsibleField>
    <CollapsibleField title="影片連結" filled={normalizeVideoLinks(editing?.video_links).length>0}><VideoLinksFields editing={editing} hideTitle/></CollapsibleField>
    <AnnouncementExtraFields editing={editing}/>
    <CollapsibleField title="上傳檔案" filled={(editing?.attachments??[]).length>0}><AttachmentGroupsFields editing={editing} hideTitle/></CollapsibleField>
  </>;
}

function SignaturePicker({employees,initialIds,hideTitle}:{employees:Employee[];initialIds:string[];hideTitle?:boolean}){
  // 處長不需要簽名；名單只列啟用中帳號（後端 list_signable_employees 已過濾停用/移除）
  const signable=employees.filter(e=>e.role!=="director"&&["dept_1","dept_2","dept_6"].includes(e.department_id??""));
  const [selected,setSelected]=useState<string[]>(initialIds.filter(id=>signable.some(e=>e.id===id)));
  const groups:[string,string][]=[["業務一部","dept_1"],["業務二部","dept_2"],["業務六部","dept_6"]];
  const addPerson=(id:string)=>{if(id)setSelected(prev=>prev.includes(id)?prev:[...prev,id]);};
  const selectGroup=(dept:string)=>setSelected(prev=>Array.from(new Set([...prev,...signable.filter(e=>e.department_id===dept).map(e=>e.id)])));
  const selectedPeople=selected.map(id=>signable.find(e=>e.id===id)).filter((e):e is Employee=>!!e);
  return <section className="signature-picker">
    {!hideTitle&&<strong>簽名系統</strong>}
    <p className="muted tiny">從下拉選單依部門選需要簽到的員工，他們看完公告點自己的名字確認，主管看得到誰還沒確認。不選就是不用簽到。處長不需要簽名。</p>
    <select aria-label="選擇需要簽到的員工" value="" onChange={e=>addPerson(e.target.value)}>
      <option value="">選擇員工（依部門分類）…</option>
      {groups.map(([label,dept])=>{const people=signable.filter(e=>e.department_id===dept&&!selected.includes(e.id));if(!people.length)return null;
        return <optgroup key={dept} label={label}>{people.map(e=><option key={e.id} value={e.id}>{e.chinese_name}({e.english_name})・{roleLabels[e.role]??e.role}</option>)}</optgroup>;})}
    </select>
    <div className="signature-picker-tools">
      {groups.map(([label,dept])=><button type="button" key={dept} className="ghost" onClick={()=>selectGroup(dept)}>全選{label}</button>)}
      <button type="button" className="ghost" onClick={()=>setSelected(signable.map(e=>e.id))}>全部同仁</button>
      <button type="button" className="ghost" onClick={()=>setSelected([])}>清除</button>
      <span className="muted tiny">已選 {selected.length} 人</span>
    </div>
    {selectedPeople.length>0&&<div className="signature-selected">{selectedPeople.map(e=><span key={e.id} className="signature-selected-chip">{e.chinese_name}({e.english_name})<small>{deptLabels[e.department_id??""]??""}</small><button type="button" aria-label={`移除 ${e.chinese_name}`} title="移除" onClick={()=>setSelected(prev=>prev.filter(x=>x!==e.id))}>×</button></span>)}</div>}
    {signable.length===0&&<p className="muted tiny">目前沒有可選的啟用中同仁帳號。</p>}
    <input type="hidden" name="signer_ids" value={JSON.stringify(selected)}/>
  </section>;
}

function SourceScreenshotThumb({file,onRemove}:{file:Attachment;onRemove:()=>void}){
  const [url,setUrl]=useState("");
  useEffect(()=>{let active=true;supabase.storage.from("knowledge-attachments").createSignedUrl(file.path,600).then(({data,error})=>{if(active&&!error&&data)setUrl(data.signedUrl);});return()=>{active=false;};},[file.path]);
  return <div className="source-thumb">{url?<img src={url} alt={file.name}/>:<div className="attachment-thumb-placeholder"><ImageIcon size={22}/></div>}<span title={file.name}>{file.name}</span><button type="button" className="danger-text" onClick={onRemove}>移除</button></div>;
}

function SourceScreenshotView({file,onOpen}:{file:Attachment;onOpen:(file:Attachment)=>void}){
  const [url,setUrl]=useState("");
  useEffect(()=>{let active=true;supabase.storage.from("knowledge-attachments").createSignedUrl(file.path,600).then(({data,error})=>{if(active&&!error&&data)setUrl(data.signedUrl);});return()=>{active=false;};},[file.path]);
  return <div className="source-screenshot-view">{url?<button type="button" onClick={()=>onOpen(file)} title="點開大圖"><img src={url} alt={file.name}/></button>:<div className="attachment-thumb-placeholder"><ImageIcon size={24}/></div>}<div className="attachment-meta"><strong title={file.name}>{file.name}</strong><span>來源截圖 · {formatFileSize(file.size)} · 點圖片看大圖</span></div></div>;
}

function SourceFields({editing,hideTitle}:{editing:Content|null;hideTitle?:boolean}){
  const [sourceType,setSourceType]=useState<string>(editing?.source_type??"");
  const [existing,setExisting]=useState<Attachment[]>(editing?.source_screenshots??[]);
  const [pending,setPending]=useState<{file:File;url:string}[]>([]);
  const [error,setError]=useState("");
  const fileInputRef=useRef<HTMLInputElement|null>(null);
  const pendingRef=useRef<{file:File;url:string}[]>([]);
  pendingRef.current=pending;
  const existingRef=useRef<Attachment[]>(existing);
  existingRef.current=existing;

  // 把待上傳圖片同步進表單的檔案欄位，儲存時一起送出
  useEffect(()=>{
    const input=fileInputRef.current;if(!input)return;
    try{const dt=new DataTransfer();pending.forEach(item=>dt.items.add(item.file));input.files=dt.files;}catch{/* 舊瀏覽器不支援時，仍可用點選上傳 */}
  },[pending]);
  useEffect(()=>()=>{pendingRef.current.forEach(item=>URL.revokeObjectURL(item.url));},[]);

  function addFiles(list:FileList|File[]){
    const incoming=Array.from(list).filter(file=>file.size>0);
    if(!incoming.length)return;
    const images=incoming.filter(file=>file.type.startsWith("image/")||["png","jpg","jpeg","webp","gif"].includes((file.name.split(".").pop()??"").toLowerCase()));
    if(images.length!==incoming.length){setError("來源截圖只能放圖片，請貼上或選擇圖片檔。");return;}
    const tooBig=images.find(file=>file.size>10*1024*1024);
    if(tooBig){setError(`圖片超過 10 MB：${tooBig.name||"貼上的圖片"}，請換小一點的截圖。`);return;}
    const room=10-existingRef.current.length-pendingRef.current.length;
    if(room<=0){setError("來源截圖最多 10 張，請先移除一些。");return;}
    const accepted=images.slice(0,room).map(file=>{
      const named=file.name&&file.name!=="image.png"?file:new File([file],`來源截圖-${new Date().toISOString().slice(0,19).replace(/[:T]/g,"-")}.png`,{type:file.type||"image/png"});
      return{file:named,url:URL.createObjectURL(named)};
    });
    setPending(prev=>[...prev,...accepted]);
    setError(images.length>room?"來源截圖最多 10 張，超過的沒有加入。":"");
  }

  // 在這個新增/編輯視窗裡按 Ctrl+V，有圖片就直接當來源截圖加入
  useEffect(()=>{
    const onPaste=(e:ClipboardEvent)=>{
      const files=Array.from(e.clipboardData?.files??[]).filter(file=>file.type.startsWith("image/"));
      if(!files.length)return;
      e.preventDefault();
      addFiles(files);
    };
    document.addEventListener("paste",onPaste);
    return()=>document.removeEventListener("paste",onPaste);
  },[]);

  return <section className="source-fields">
    {!hideTitle&&<strong>公告來源</strong>}
    <label>資料來源
      <select name="source_type" value={sourceType} onChange={e=>setSourceType(e.target.value)}>
        <option value="">請選擇來源（可留空）</option>
        {sourceOptions.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </label>
    {sourceType==="other"&&<label>其他來源名稱<Req/><input name="source_other" required placeholder="例如：公司公告欄、會議通知、主管口頭交代" defaultValue={editing?.source_other??""}/></label>}
    <div className="source-paste-zone" tabIndex={0}
      onDragOver={e=>e.preventDefault()}
      onDrop={e=>{e.preventDefault();addFiles(e.dataTransfer.files);}}>
      <strong>來源截圖</strong>
      <p className="muted tiny">把原始公告截圖複製後，在這個視窗按 Ctrl+V 貼上；也可以把圖片拖進來，或點下面按鈕選圖片。最多 10 張，單張上限 10 MB。</p>
      <label className="source-file-label">點選上傳圖片
        <input ref={fileInputRef} name="source_screenshots" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif" onChange={e=>{if(e.target.files)addFiles(e.target.files);}}/>
      </label>
      {error&&<p className="notice">{error}</p>}
      {(existing.length>0||pending.length>0)&&<div className="source-thumb-grid">
        {existing.map(file=><SourceScreenshotThumb key={file.path} file={file} onRemove={()=>setExisting(prev=>prev.filter(f=>f.path!==file.path))}/>)}
        {pending.map((item,index)=><div className="source-thumb" key={item.url}><img src={item.url} alt={item.file.name}/><span title={item.file.name}>{item.file.name}</span><button type="button" className="danger-text" onClick={()=>{URL.revokeObjectURL(item.url);setPending(prev=>prev.filter((_,i)=>i!==index));}}>移除</button></div>)}
      </div>}
    </div>
    <input type="hidden" name="source_screenshots_existing" value={JSON.stringify(existing)}/>
  </section>;
}

function BlockEditor({initialValue,hideTitle}:{initialValue:ContentBlock[];hideTitle?:boolean}){
  const [blocks,setBlocks]=useState<ContentBlock[]>(initialValue);
  function update(index:number,patch:Partial<ContentBlock>){setBlocks(prev=>prev.map((block,i)=>i===index?{...block,...patch}:block));}
  function move(index:number,direction:number){setBlocks(prev=>{const next=[...prev];const target=index+direction;if(target<0||target>=next.length)return prev;[next[index],next[target]]=[next[target],next[index]];return next;});}
  return <section className="block-editor"><div className="block-editor-head">{!hideTitle&&<strong>內容積木</strong>}<button type="button" className="ghost" onClick={()=>setBlocks(prev=>[...prev,{id:crypto.randomUUID(),type:"text",title:"",content:""}])}>＋ 新增積木</button></div><input type="hidden" name="blocks" value={JSON.stringify(blocks)}/>{blocks.length===0&&<p className="muted">尚未新增積木，可依序加入標題、文字、提醒或條列內容。</p>}{blocks.map((block,index)=><div className="block-editor-item" key={block.id}><div className="block-editor-tools"><select value={block.type} onChange={e=>update(index,{type:e.target.value as ContentBlock["type"]})}><option value="heading">標題</option><option value="text">文字</option><option value="callout">重點提醒</option><option value="list">條列內容</option></select><button type="button" className="ghost" onClick={()=>move(index,-1)} disabled={index===0}>↑</button><button type="button" className="ghost" onClick={()=>move(index,1)} disabled={index===blocks.length-1}>↓</button><button type="button" className="danger-text" onClick={()=>setBlocks(prev=>prev.filter((_,i)=>i!==index))}>移除</button></div><input value={block.title} onChange={e=>update(index,{title:e.target.value})} placeholder="積木標題（可留白）"/><textarea rows={block.type==="list"?5:3} value={block.content} onChange={e=>update(index,{content:e.target.value})} placeholder={block.type==="list"?"每一行會成為一個條列項目":"輸入這個積木的內容"}/></div>)}</section>;
}


function ContactPhoto({path,name,large}:{path:string|null;name:string;large?:boolean}){
  const [url,setUrl]=useState<string|null>(null);
  useEffect(()=>{let active=true;setUrl(null);if(path)supabase.storage.from("knowledge-attachments").createSignedUrl(path,3600).then(({data,error})=>{if(active&&!error&&data)setUrl(data.signedUrl);});return()=>{active=false;};},[path]);
  return url?<img className={large?"contact-photo-preview":"contact-photo"} src={url} alt={`${name}的照片`}/>:<span className={large?"contact-photo-placeholder":"contact-photo contact-photo-fallback"}>{name.slice(0,1)}</span>;
}
function ContentList({items,canEdit,canDelete,onEdit,onDelete,bookmarkedIds,onToggleBookmark,cardPrefs,onOpenCard,onSetCardColor,onToggleCardPin,onMoveCard,onReorder,signatures={},profileId,onSign,dragPropsFor}:{items:Content[];canEdit:(item:Content)=>boolean;canDelete:(item:Content)=>boolean;onEdit:(item:Content)=>void;onDelete:(item:Content)=>void;bookmarkedIds:string[];onToggleBookmark:(item:Content)=>void;cardPrefs:Record<string,CardPref>;onOpenCard:(item:Content)=>void;onSetCardColor:(item:Content,color:string|null)=>void;onToggleCardPin:(item:Content)=>void;onMoveCard:(item:Content,direction:number,list:Content[])=>void;onReorder:(dragged:Content,target:Content,before:boolean,list:Content[])=>void;signatures?:Record<string,Signer[]>;profileId?:string;onSign?:(item:Content)=>void;dragPropsFor?:(item:Content)=>Record<string,unknown>}){
  const [colorPickerFor,setColorPickerFor]=useState<string|null>(null);
  const [dragId,setDragId]=useState<string|null>(null);
  const [dropHint,setDropHint]=useState<{id:string;before:boolean}|null>(null);
  if(!items.length)return <div className="empty"><CircleHelp size={26}/><strong>目前沒有內容</strong><span>新增內容後，這裡就會顯示資料。</span></div>;
  return <div className="content-grid">{items.map((item,index)=>{
    const pref=cardPrefs[item.id];
    const hex=cardColorHex(pref?.color);
    const stop=(fn:()=>void)=>(e:React.MouseEvent)=>{e.stopPropagation();fn();};
    const dp=(dragPropsFor?dragPropsFor(item):{}) as {draggable?:boolean;title?:string;onDragStart?:(e:React.DragEvent)=>void;onDragEnd?:()=>void};
    return <article className={`content-card title-card${dragId===item.id?" dragging":""}${dropHint?.id===item.id?(dropHint.before?" drop-before":" drop-after"):""}`} key={item.id} onClick={()=>onOpenCard(item)} draggable title="按住拖曳排你的順序（只有你自己）；拖到左邊其他區域可移動內容"
      onDragStart={e=>{setDragId(item.id);if(dp.onDragStart)dp.onDragStart(e);else{e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",item.id);}catch{}}}}
      onDragEnd={()=>{setDragId(null);setDropHint(null);if(dp.onDragEnd)dp.onDragEnd();}}
      onDragOver={e=>{if(dragId&&dragId!==item.id){e.preventDefault();e.dataTransfer.dropEffect="move";const r=e.currentTarget.getBoundingClientRect();const before=e.clientY<r.top+r.height/3?true:e.clientY>r.bottom-r.height/3?false:e.clientX<r.left+r.width/2;setDropHint({id:item.id,before});}}}
      onDragLeave={()=>{if(dropHint?.id===item.id)setDropHint(null);}}
      onDrop={e=>{e.preventDefault();const dragged=items.find(x=>x.id===dragId);const before=dropHint?.id===item.id?dropHint.before:true;setDragId(null);setDropHint(null);if(dragged)onReorder(dragged,item,before,items);}}
      style={hex?{border:`3px solid ${hex}`}:undefined}>
      <div className="content-meta"><span className="dept-tag">{deptLabels[item.department_id]??"主管區"}</span><span className={effectiveStatus(item)==="ongoing"?"status active":"status"}>{statusLabel(effectiveStatus(item))}</span>{pref?.pinned&&<span className="pinned"><Pin size={11}/> 已釘選</span>}{hasWebpage(item)&&<span className="webpage-tag">網頁內容</span>}{(item.video_links??[]).length>0&&<span className="webpage-tag">影片 {(item.video_links??[]).length} 支</span>}{isAnnouncementLike(item)&&sourceLabel(item)&&<span className="source-tag">來源：{sourceLabel(item)}</span>}{isAnnouncementLike(item)&&(item.source_screenshots??[]).length>0&&<span className="source-tag">來源截圖 {(item.source_screenshots??[]).length} 張</span>}</div>
      <h3>{item.title}</h3>
      {isAnnouncementLike(item)&&(signatures[signerKey(item)]??[]).length>0&&<SignaturePanel signers={signatures[signerKey(item)]} profileId={profileId} onSign={onSign?()=>onSign(item):undefined}/>}
      <div className="card-toolbar" onClick={e=>e.stopPropagation()}>
        <button type="button" className="card-tool" title="標色（只有你自己看得到）" aria-label="標色" onClick={stop(()=>setColorPickerFor(colorPickerFor===item.id?null:item.id))}><span className="color-dot" style={{background:hex??"transparent",borderColor:hex??"currentColor"}}/><Palette size={15}/></button>
        <button type="button" className={pref?.pinned?"card-tool active":"card-tool"} title={pref?.pinned?"取消釘選":"釘選到最前面（只有你自己）"} aria-label="釘選" aria-pressed={!!pref?.pinned} onClick={stop(()=>onToggleCardPin(item))}><Pin size={15} fill={pref?.pinned?"currentColor":"none"}/></button>
        {item.module!=="supervisor"&&<button type="button" className={bookmarkedIds.includes(item.id)?"card-tool active":"card-tool"} title={bookmarkedIds.includes(item.id)?"取消收藏":"加入收藏"} aria-label="收藏" onClick={stop(()=>onToggleBookmark(item))}><Star size={15} fill={bookmarkedIds.includes(item.id)?"currentColor":"none"}/></button>}
        <button type="button" className="card-tool" title="往前移（你的個人順序）" aria-label="往前移" disabled={index===0} onClick={stop(()=>onMoveCard(item,-1,items))}><ArrowUp size={15}/></button>
        <button type="button" className="card-tool" title="往後移（你的個人順序）" aria-label="往後移" disabled={index===items.length-1} onClick={stop(()=>onMoveCard(item,1,items))}><ArrowDown size={15}/></button>
        {canEdit(item)&&<button type="button" className="card-tool" title="編輯" aria-label="編輯" onClick={stop(()=>onEdit(item))}><Pencil size={15}/></button>}
        {canDelete(item)&&<button type="button" className="card-tool danger" title="刪除" aria-label="刪除" onClick={stop(()=>onDelete(item))}><Trash2 size={15}/></button>}
      </div>
      {colorPickerFor===item.id&&<div className="color-picker" onClick={e=>e.stopPropagation()}>
        <button type="button" className="color-cancel" onClick={stop(()=>{onSetCardColor(item,null);setColorPickerFor(null);})}>取消標色</button>
        {cardColors.map(c=><button type="button" key={c.key} className={pref?.color===c.key?"color-swatch selected":"color-swatch"} style={{background:c.hex}} title={c.label} aria-label={c.label} onClick={stop(()=>{onSetCardColor(item,c.key);setColorPickerFor(null);})}/>)}
      </div>}
    </article>;
  })}</div>;
}


function ContentTable({items,columns,fields,canEdit,canDelete,onEdit,onDelete,bookmarkedIds,onToggleBookmark,onOpen,signatures={},dragPropsFor,cardPrefs,onSetCardColor,onTogglePin,onReorder}:{items:Content[];columns:string[];fields:CustomField[];canEdit:(item:Content)=>boolean;canDelete:(item:Content)=>boolean;onEdit:(item:Content)=>void;onDelete:(item:Content)=>void;bookmarkedIds:string[];onToggleBookmark:(item:Content)=>void;onOpen:(item:Content)=>void;signatures?:Record<string,Signer[]>;dragPropsFor?:(item:Content)=>Record<string,unknown>;cardPrefs:Record<string,CardPref>;onSetCardColor:(item:Content,color:string|null)=>void;onTogglePin:(item:Content)=>void;onReorder:(dragged:Content,target:Content,before:boolean,list:Content[])=>void}){
  const [colorPickerFor,setColorPickerFor]=useState<string|null>(null);
  const [dragId,setDragId]=useState<string|null>(null);
  const [dropHint,setDropHint]=useState<{id:string;before:boolean}|null>(null);
  const fieldByKey=new Map(fields.map(f=>[f.field_key,f]));
  const effectiveColumns=(columns.length?columns.filter(c=>c!=="summary"):[]).length?columns.filter(c=>c!=="summary"):["title","files","status","department","updated_at",...fields.map(f=>f.field_key)];
  const headerFor=(column:string)=>builtinColumns[column]??fieldByKey.get(column)?.label??column;
  const stop=(e:React.MouseEvent)=>e.stopPropagation();
  const filesCell=(item:Content)=>{
    const files=item.attachments??[];
    if(!item.reference_url&&!files.length&&!getWebpage(item))return <span className="muted">—</span>;
    return <div className="table-files" onClick={stop}>
      {getWebpage(item)&&<button type="button" className="table-file-chip" onClick={()=>onOpen(item)}><Link2 size={13}/>檢視網頁</button>}
      {item.reference_url&&<a className="table-file-chip" href={item.reference_url} target="_blank" rel="noreferrer" title={item.reference_url}><Link2 size={13}/>開啟連結</a>}
      {files.length>0&&<button type="button" className="table-file-chip" title={files.map(f=>f.name).join("、")} onClick={()=>onOpen(item)}><AttachmentKindIcon file={files[0]} size={13}/>{attachmentKindLabel[attachmentKind(files[0])]}{files.length>1?` 等 ${files.length} 個檔案`:""}</button>}
    </div>;
  };
  const cellFor=(item:Content,column:string)=>{
    if(column==="title"){const sigs=signatures[signerKey(item)]??[];return <><strong>{item.title}</strong>{cardPrefs[item.id]?.pinned&&<span className="pinned"><Pin size={11} fill="currentColor"/> 已釘選</span>}{item.is_pinned&&<span className="pinned"><Pin size={11}/> 置頂</span>}{isAnnouncementLike(item)&&sourceLabel(item)&&<span className="source-tag">來源：{sourceLabel(item)}</span>}{sigs.length>0&&<span className="source-tag">簽名表 已確認 {sigs.filter(x=>x.signed_at).length}／{sigs.length} 人</span>}</>;}
    if(column==="files")return filesCell(item);
    if(column==="status")return <span className={effectiveStatus(item)==="ongoing"?"status active":"status"}>{statusLabel(effectiveStatus(item))}</span>;
    if(column==="department")return deptLabels[item.department_id]??item.department_id;
    if(column==="updated_at")return new Date(item.updated_at).toLocaleString("zh-TW");
    if(column==="tags")return (item.tags??[]).map(t=>"#"+t).join(" ")||"—";
    const value=item.custom_data?.[column];
    const field=fieldByKey.get(column);
    if(field?.field_type==="url"&&typeof value==="string"&&value)return <a className="reference-link" href={value} target="_blank" rel="noreferrer" onClick={stop}>{value}</a>;
    return formatCustomValue(value);
  };
  if(!items.length)return <div className="empty"><CircleHelp size={26}/><strong>目前沒有內容</strong><span>新增內容後，這裡就會以表格顯示資料。</span></div>;
  return <div className="table-wrap"><table><thead><tr><th className="row-color-head" title="標色與釘選（只有你自己看得到，不影響其他人）">標色・釘選</th>{effectiveColumns.map(column=><th key={column}>{headerFor(column)}</th>)}<th>收藏</th><th>管理</th></tr></thead><tbody>
    {items.map(item=>{const pref=cardPrefs[item.id];const hex=cardColorHex(pref?.color);const dp=(dragPropsFor?dragPropsFor(item):{}) as {onDragStart?:(e:React.DragEvent)=>void;onDragEnd?:()=>void};
    return <Fragment key={item.id}><tr className={`clickable-row${dragId===item.id?" dragging":""}${dropHint?.id===item.id?(dropHint.before?" drop-before":" drop-after"):""}`} onClick={()=>onOpen(item)} draggable title="按住拖曳排你的順序（只有你自己）；拖到左邊其他區域可移動內容，點這一列打開完整內容"
      onDragStart={e=>{setDragId(item.id);if(dp.onDragStart)dp.onDragStart(e);else{e.dataTransfer.effectAllowed="move";try{e.dataTransfer.setData("text/plain",item.id);}catch{}}}}
      onDragEnd={()=>{setDragId(null);setDropHint(null);if(dp.onDragEnd)dp.onDragEnd();}}
      onDragOver={e=>{if(dragId&&dragId!==item.id){e.preventDefault();e.dataTransfer.dropEffect="move";const r=e.currentTarget.getBoundingClientRect();setDropHint({id:item.id,before:e.clientY<r.top+r.height/2});}}}
      onDragLeave={()=>{if(dropHint?.id===item.id)setDropHint(null);}}
      onDrop={e=>{e.preventDefault();const dragged=items.find(x=>x.id===dragId);const before=dropHint?.id===item.id?dropHint.before:true;setDragId(null);setDropHint(null);if(dragged)onReorder(dragged,item,before,items);}}>
      <td className="row-color-cell" onClick={stop}><div className="row-pref-tools"><button type="button" className="row-color-btn" title="標色（只有你自己看得到，不影響其他人）" aria-label="標色" onClick={()=>setColorPickerFor(colorPickerFor===item.id?null:item.id)}><span className="row-color-bar" style={hex?{background:hex,borderColor:hex}:undefined}/><Palette size={13}/></button><button type="button" className={pref?.pinned?"row-pin-btn active":"row-pin-btn"} title={pref?.pinned?"取消釘選（只有你自己）":"釘選到最前面（只有你自己，不影響其他人）"} aria-label={pref?.pinned?"取消釘選":"釘選"} aria-pressed={!!pref?.pinned} onClick={()=>onTogglePin(item)}><Pin size={16} fill={pref?.pinned?"currentColor":"none"}/></button></div></td>
      {effectiveColumns.map(column=><td key={column}>{cellFor(item,column)}</td>)}
      <td onClick={stop}><button className="bookmark-action" onClick={()=>onToggleBookmark(item)} title={bookmarkedIds.includes(item.id)?"取消收藏":"加入收藏"}><Bookmark size={14} fill={bookmarkedIds.includes(item.id)?"currentColor":"none"}/>{bookmarkedIds.includes(item.id)?"已收藏":"收藏"}</button></td>
      <td onClick={stop}><div className="row-actions">{canEdit(item)&&<button onClick={()=>onEdit(item)}>編輯</button>}{canDelete(item)&&<button className="danger-text" onClick={()=>onDelete(item)}>刪除</button>}{!canEdit(item)&&!canDelete(item)&&<span className="muted">—</span>}</div></td>
    </tr>
    {colorPickerFor===item.id&&<tr className="row-color-picker-row"><td colSpan={effectiveColumns.length+3} onClick={stop}><div className="color-picker row-color-picker">
      <span className="muted">標色（只有你自己看得到）</span>
      <button type="button" className="color-cancel" onClick={()=>{onSetCardColor(item,null);setColorPickerFor(null);}}>取消標色</button>
      {cardColors.map(c=><button type="button" key={c.key} className={pref?.color===c.key?"color-swatch selected":"color-swatch"} style={{background:c.hex}} title={c.label} aria-label={c.label} onClick={()=>{onSetCardColor(item,c.key);setColorPickerFor(null);}}/>)}
    </div></td></tr>}
    </Fragment>;})}
  </tbody></table></div>;
}

function prepareWebpage(html:string,baseUrl?:string){
  // 根本修法（2026-12-24）：匯入網頁改用 Blob URL 呈現，iframe 是一個真正獨立的
  // 文件，錨點 href="#段落" 由瀏覽器原生跳轉，不再依賴攔截腳本。
  // 之前用 srcdoc 的問題：srcdoc 文件的連結基準是主站網址，href="#line" 會被
  // 解析成主站網址加錨點，主站又有 frame-ancestors 'none' 與 X-Frame-Options: DENY，
  // 點導覽就整頁「拒絕連線」；注入的守衛腳本又被主站 CSP（script-src 'self'，
  // srcdoc 繼承主站政策）擋下，根本沒跑起來，所以多次微調都無效。
  // 這版只做呈現前改寫：段落錨點一律改原生 href="#id"、外部連結另開分頁、
  // 相對資源以原始網址補絕對、移除 base（base 會讓錨點解析去原站）與原網頁 CSP。
  const style="<style>html,body{width:100%!important;max-width:none!important}body>*{max-width:none!important}.wrap,.container,main{max-width:none!important;width:100%!important;box-sizing:border-box}</style>";
  try{
    const doc=new DOMParser().parseFromString(html,"text/html");
    doc.querySelectorAll('meta[http-equiv="Content-Security-Policy" i],base').forEach(el=>el.remove());
    const base=baseUrl||"";
    const fragmentTargets=new Set<string>();
    doc.querySelectorAll("[id],[name]").forEach(el=>{const v=el.getAttribute("id")||el.getAttribute("name");if(v)fragmentTargets.add(v);});
    const hasFragment=(frag:string)=>{if(!frag)return false;if(fragmentTargets.has(frag))return true;try{return fragmentTargets.has(decodeURIComponent(frag));}catch{return false;}};
    doc.querySelectorAll("a[href]").forEach(a=>{
      const raw=(a.getAttribute("href")||"").trim();
      if(!raw)return;
      a.removeAttribute("data-oneclass-anchor");a.removeAttribute("data-oneclass-anchor-text");
      const toNativeAnchor=(id:string)=>{a.setAttribute("href","#"+id);a.removeAttribute("target");a.removeAttribute("rel");};
      if(raw.startsWith("#")){toNativeAnchor(raw.slice(1));return;}
      if(/^(mailto:|tel:|sms:)/i.test(raw))return;
      if(/^javascript:/i.test(raw)){a.removeAttribute("href");return;}
      let resolved:URL|null=null;
      try{resolved=new URL(raw,base||undefined);}catch{resolved=null;}
      if(resolved&&/^https?:$/i.test(resolved.protocol)){
        const frag=resolved.hash?resolved.hash.slice(1):"";
        // 連結錨點對得到文件內段落（Ctrl+S 下載檔常見的原站絕對網址加錨點）一律原生內部跳轉
        if(frag&&hasFragment(frag)){toNativeAnchor(frag);return;}
        a.setAttribute("href",resolved.href);a.setAttribute("target","_blank");a.setAttribute("rel","noopener noreferrer");return;
      }
      const hashAt=raw.indexOf("#");
      if(hashAt>=0&&hasFragment(raw.slice(hashAt+1)))toNativeAnchor(raw.slice(hashAt+1));else a.removeAttribute("href");
    });
    if(base){
      doc.querySelectorAll("[src],[poster]").forEach(el=>{
        for(const attr of ["src","poster"]){const v=el.getAttribute(attr);if(v&&!/^(data:|blob:|https?:|\/\/)/i.test(v.trim())){try{el.setAttribute(attr,new URL(v,base).href);}catch{/* 保留原值 */}}}
      });
      doc.querySelectorAll("[srcset]").forEach(el=>{const v=el.getAttribute("srcset");if(v)el.setAttribute("srcset",v.split(",").map(part=>{const t=part.trim().split(/\s+/);if(t[0]&&!/^(data:|blob:|https?:|\/\/)/i.test(t[0])){try{t[0]=new URL(t[0],base).href;}catch{/* 保留原值 */}}return t.join(" ");}).join(", "));});
      doc.querySelectorAll('link[href]').forEach(el=>{const v=el.getAttribute("href");if(v&&!/^(data:|https?:|\/\/)/i.test(v.trim())){try{el.setAttribute("href",new URL(v,base).href);}catch{/* 保留原值 */}}});
    }
    const styleHolder=doc.createElement("div");styleHolder.innerHTML=style;
    while(styleHolder.firstChild)doc.head.appendChild(styleHolder.firstChild);
    return "<!DOCTYPE html>"+doc.documentElement.outerHTML;
  }catch{
    return /<\/head>/i.test(html)?html.replace(/<\/head>/i,()=>style+"</head>"):style+html;
  }
}
function WebpageViewer({webpage,title,itemId,index}:{webpage:Webpage;title:string;itemId?:string;index?:number}){
  const displayTitle=webpage.title?.trim()||(index!==undefined?`匯入網頁 ${index+1}`:webpage.name||"網頁內容");
  const [zoom,setZoom]=useState(1);
  const [fetchedHtml,setFetchedHtml]=useState<string|null>(null);
  const canvaEmbed=canvaEmbedUrl(webpage.url);const youtubeEmbed=youtubeEmbedUrl(webpage.url);const externalEmbed=canvaEmbed??youtubeEmbed;
  const [fetchState,setFetchState]=useState<"idle"|"loading"|"failed">(webpage.kind==="url"&&!externalEmbed?"loading":"idle");
  useEffect(()=>{if(externalEmbed||webpage.kind!=="url"||!webpage.url)return;let active=true;setFetchState("loading");supabase.functions.invoke("fetch-webpage",{body:{url:webpage.url,content_id:itemId}}).then(({data,error})=>{if(!active)return;if(!error&&data?.html){setFetchedHtml(data.html);setFetchState("idle");}else setFetchState("failed");}).catch(()=>{if(active)setFetchState("failed");});return()=>{active=false;};},[webpage.kind,webpage.url,itemId]);
  const effectiveHtml=externalEmbed?undefined:webpage.kind==="html"?webpage.html:fetchedHtml??undefined;
  const preparedHtml=useMemo(()=>effectiveHtml?prepareWebpage(effectiveHtml,webpage.url):null,[effectiveHtml,webpage.url]);
  // 匯入網頁改走專用隔離檢視頁 /imported-viewer.html（2026-12-31 修樣式消失）：
  // 直接用 Blob URL 塞進主站畫面會繼承主站嚴格安全政策，AI 產生的 .html 常用的
  // 外部樣式/程式（Tailwind CDN、Google Fonts、FontAwesome）與頁內互動程式全被
  // 擋下，變成無樣式純文字。檢視頁在 _headers 有自己一組政策放行外部 https
  // 樣式/字型/程式，主站政策不變；內容用 postMessage 傳入，檢視頁內再以
  // Blob URL 加 sandbox（不給 allow-same-origin、不給 allow-top-navigation）
  // 呈現，讀不到主站登入狀態、不能跳轉主頁面，錨點原生跳轉。
  const viewerRef=useRef<HTMLIFrameElement>(null);
  const preparedRef=useRef<string|null>(null);
  preparedRef.current=preparedHtml;
  useEffect(()=>{
    const onMessage=(event:MessageEvent)=>{
      if(event.source!==viewerRef.current?.contentWindow)return;
      if((event.data as any)?.type!=="oneclass-imported-ready")return;
      const html=preparedRef.current;
      if(html)viewerRef.current?.contentWindow?.postMessage({type:"oneclass-imported-html",html},"*");
    };
    window.addEventListener("message",onMessage);
    return()=>window.removeEventListener("message",onMessage);
  },[]);
  const viewerKey=useMemo(()=>preparedHtml?`${preparedHtml.length}-${preparedHtml.slice(0,64)}-${preparedHtml.slice(-64)}`:null,[preparedHtml]);
  const boxRef=useRef<HTMLDivElement>(null);
  const openNewTab=()=>{
    if(externalEmbed&&webpage.url){window.open(webpage.url,"_blank","noopener,noreferrer");return;}
    if(preparedHtml){
      // 另開分頁也走隔離檢視頁：新分頁等檢視頁回報就緒後把內容傳過去，
      // 匯入網頁在新分頁裡一樣是 sandbox 隔離，讀不到登入狀態。
      const win=window.open("/imported-viewer.html","_blank");
      if(win){
        const html=preparedHtml;
        const onReady=(event:MessageEvent)=>{
          if(event.source!==win)return;
          if((event.data as any)?.type!=="oneclass-imported-ready")return;
          window.removeEventListener("message",onReady);
          win.postMessage({type:"oneclass-imported-html",html},"*");
        };
        window.addEventListener("message",onReady);
        window.setTimeout(()=>window.removeEventListener("message",onReady),30000);
        return;
      }
    }
    if(webpage.url)window.open(webpage.url,"_blank","noopener,noreferrer");
  };
  const fullscreen=()=>{boxRef.current?.requestFullscreen?.().catch(()=>undefined);};
  return <div className="webpage-viewer">
    <div className="webpage-toolbar">
      <strong>{displayTitle}</strong>
      <span className="webpage-tools">
        {!externalEmbed&&<><button type="button" className="ghost" onClick={()=>setZoom(z=>Math.max(0.5,Math.round((z-0.1)*10)/10))} title="縮小">－</button>
        <span className="muted tiny">{Math.round(zoom*100)}%</span>
        <button type="button" className="ghost" onClick={()=>setZoom(z=>Math.min(2,Math.round((z+0.1)*10)/10))} title="放大">＋</button>
        <button type="button" className="ghost" onClick={()=>setZoom(1)}>還原大小</button></>}
        <button type="button" className="ghost" onClick={fullscreen}><Maximize2 size={14}/>全螢幕</button>
        <button type="button" className="ghost" onClick={openNewTab}><ExternalLink size={14}/>另開分頁</button>
      </span>
    </div>
    <div className={externalEmbed?"webpage-frame-box canva-frame-box":"webpage-frame-box"} ref={boxRef}>
      {externalEmbed?<iframe key={externalEmbed} className="webpage-frame canva-frame" title={displayTitle} src={externalEmbed} allowFullScreen loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation"/>:fetchState==="loading"?<div className="webpage-loading">正在把網頁內容抓進系統存檔，之後開啟就不用再連外部，請稍候…</div>:preparedHtml?<iframe key={viewerKey??"viewer"} ref={viewerRef} className="webpage-frame" title={displayTitle} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms allow-modals allow-downloads" referrerPolicy="no-referrer"
        style={{width:`${100/zoom}%`,height:`${100/zoom}%`,transform:`scale(${zoom})`}}
        src="/imported-viewer.html"/>:<div className="webpage-loading">這個網址目前抓不到內容，可能是對方網站不公開或太大。請按上方「另開分頁」直接開啟，或編輯這筆內容改上傳 .html 檔。</div>}
    </div>
    {youtubeEmbed?<>
      <p className="muted tiny">這是 YouTube 影片，直接在系統裡播放（可按上方「全螢幕」放大看）。影片沒有存進系統，開啟時連到 YouTube 播放；影片在 YouTube 被下架或改成私人，這裡也會看不到。</p>
      <p className="muted tiny">如果畫面顯示無法播放，可能是這支影片的作者不允許內嵌播放，請按上方「另開分頁」到 YouTube 看。</p>
      {webpage.url&&<p className="muted tiny">原始網址：{webpage.url}</p>}
    </>:canvaEmbed?<>
      <p className="muted tiny">這是 Canva 簡報，直接在系統裡播放（可用下方箭頭或鍵盤換頁，也可按上方「全螢幕」）。Canva 內容沒有存進系統，開啟時連到 Canva 顯示；Canva 那邊更新，這裡會跟著更新。</p>
      <p className="muted tiny">如果畫面空白或要求登入，代表 Canva 分享權限還沒開放：請到 Canva 按「分享」，把權限設成「任何人可檢視」，再回來重新整理。也可以按上方「另開分頁」直接在 Canva 看。</p>
      {webpage.url&&<p className="muted tiny">原始網址：{webpage.url}</p>}
    </>:<>
      {webpage.url&&<p className="muted tiny">原始網址：{webpage.url}（內容已存進系統，開啟不再連外部；原始網頁更新後，重新編輯儲存即可更新）</p>}
      <p className="muted tiny">網頁在安全隔離區顯示，互動功能可用，但讀不到你的登入狀態；圖片可用上方＋／－縮放。</p>
    </>}
  </div>;
}

function VideoLinksFields({editing,hideTitle}:{editing:Content|null;hideTitle?:boolean}){
  const initial=normalizeVideoLinks(editing?.video_links);
  const [rows,setRows]=useState<VideoLink[]>(initial.length?initial:[{title:"",url:""}]);
  const update=(i:number,patch:Partial<VideoLink>)=>setRows(prev=>prev.map((r,j)=>j===i?{...r,...patch}:r));
  return <section className="webpage-import video-links-fields">
    {!hideTitle&&<strong>影片連結</strong>}
    <p className="muted tiny">貼 YouTube 影片網址（其他影片連結也可以），開啟內容時會在系統裡依序播放。需要第二支、第三支影片，按「＋ 新增影片連結」。標題可以不填。沒有影片就留空。</p>
    <input type="hidden" name="video_links" value={JSON.stringify(rows)}/>
    {rows.map((row,i)=><div className="video-link-row" key={i}>
      <span className="video-link-number">{i+1}</span>
      <input aria-label={`影片 ${i+1} 標題（選填）`} placeholder="影片標題（選填）" value={row.title??""} onChange={e=>update(i,{title:e.target.value})}/>
      <input aria-label={`影片 ${i+1} 連結`} type="url" placeholder="貼上影片網址 https://…" value={row.url} onChange={e=>update(i,{url:e.target.value})}/>
      {rows.length>1&&<button type="button" className="ghost video-link-remove" onClick={()=>setRows(prev=>prev.filter((_,j)=>j!==i))}>移除</button>}
    </div>)}
    {rows.length<10&&<button type="button" className="ghost video-link-add" onClick={()=>setRows(prev=>[...prev,{title:"",url:""}])}><Plus size={15}/> 新增影片連結</button>}
  </section>;
}
function VideoLinksView({links}:{links?:VideoLink[]}){
  const list=normalizeVideoLinks(links);
  if(!list.length)return null;
  return <div className="video-links-view"><h3>影片</h3>{list.map((link,i)=>{
    const embed=videoEmbedUrl(link.url);const title=link.title||`影片 ${i+1}`;
    return <div className="video-link-view" key={i}>
      <div className="video-link-head"><strong>{title}</strong><a className="ghost video-open-link" href={link.url} target="_blank" rel="noreferrer"><ExternalLink size={14}/>另開分頁</a></div>
      {embed?<div className="video-frame-box"><iframe className="video-frame" title={title} src={embed} allowFullScreen loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms allow-presentation"/></div>
      :isDirectVideoFile(link.url)?<div className="video-frame-box"><video className="video-frame" controls preload="metadata" src={link.url}/></div>
      :<p className="muted tiny">這個影片連結無法直接在系統裡播放，請按上方「另開分頁」開啟：<a href={link.url} target="_blank" rel="noreferrer">{link.url}</a></p>}
    </div>;
  })}</div>;
}
function AttachmentGroupsFields({editing,hideTitle}:{editing:Content|null;hideTitle?:boolean}){
  const [groups,setGroups]=useState<number[]>([0]);
  const nextId=useRef(1);
  return <section className="webpage-import">
    {!hideTitle&&<strong>上傳檔案</strong>}
    <p className="muted tiny">圖片／PDF／PPT／Word／Excel／HTML 網頁，單檔上限 10 MB，每組可多選。需要再加一組檔案，按「＋ 新增上傳檔案」。不用上傳就留空。</p>
    {groups.map((gid,i)=><div className="attachment-group-row" key={gid}>
      <span className="video-link-number">{i+1}</span>
      <input aria-label={`上傳檔案第 ${i+1} 組`} name="attachments" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.html,.htm,text/html"/>
      {groups.length>1&&<button type="button" className="ghost" onClick={()=>setGroups(prev=>prev.filter(x=>x!==gid))}>移除這組</button>}
    </div>)}
    {groups.length<10&&<button type="button" className="ghost video-link-add" onClick={()=>setGroups(prev=>[...prev,nextId.current++])}><Plus size={15}/> 新增上傳檔案</button>}
    {editing?.attachments?.length?<p className="muted tiny">目前已有 {editing.attachments.length} 個附件：{editing.attachments.map(f=>f.name).join("、")}。再選檔案會新增，不會取代舊的。</p>:null}
  </section>;
}
function WebpageImportFields({editing,hideTitle}:{editing:Content|null;hideTitle?:boolean}){
  const existingList=editing?getWebpages(editing):[];
  type Row={id:number;mode:string;existing?:Webpage};
  const [rows,setRows]=useState<Row[]>(existingList.length?existingList.map((wp,i)=>({id:i,mode:wp.url?"url":"paste",existing:wp})):[{id:0,mode:"none"}]);
  const nextId=useRef(rows.length);
  const setMode=(id:number,mode:string)=>setRows(prev=>prev.map(r=>r.id===id?{...r,mode}:r));
  return <section className="webpage-import">
    {!hideTitle&&<strong>匯入網頁（AI 做好的網頁放這裡）</strong>}
    <p className="muted tiny">每一筆三種方式選一種，匯入後點這筆內容就會依序以網頁呈現（左邊分類、圖片、互動功能都保留）。每一筆都可以自己命名（選填，沒填會顯示「匯入網頁 1、2…」）。需要第二份、第三份網頁，按「＋ 新增匯入網頁」。不需要就選「不匯入」。</p>
    <input type="hidden" name="webpage_modes" value={JSON.stringify(rows.map(r=>r.mode))}/>
    {rows.map((row,i)=><div className="webpage-import-row" key={row.id}>
      <div className="webpage-import-row-head"><span className="video-link-number">{i+1}</span><input className="webpage-title-input" name={`webpage_title_${i}`} aria-label={`匯入網頁 ${i+1} 名稱（選填）`} placeholder="網頁名稱（選填）" defaultValue={row.existing?.title??""}/>{rows.length>1&&<button type="button" className="ghost" onClick={()=>setRows(prev=>prev.filter(r=>r.id!==row.id))}>移除這一筆</button>}</div>
      <div className="webpage-mode-row">
        {[["none","不匯入"],["file","上傳 .html 檔"],["paste","貼上 HTML 程式碼"],["url","貼上網頁網址"]].map(([v,label])=><button type="button" key={v} className={row.mode===v?"webpage-mode selected":"webpage-mode"} aria-pressed={row.mode===v} onClick={()=>setMode(row.id,v)}>{label}</button>)}
      </div>
      {row.mode==="file"&&<label>選擇 .html 網頁檔案（單檔上限 10 MB）{row.existing?.kind==="html"?"；不選新檔案會保留原本的網頁":""}<input name={`webpage_file_${i}`} type="file" accept=".html,.htm,text/html"/></label>}
      {row.mode==="paste"&&<label>貼上 HTML 程式碼<textarea name={`webpage_html_${i}`} rows={6} placeholder="把 AI 給你的整份 HTML 貼在這裡" defaultValue={row.existing?.kind==="html"?row.existing.html:""}/></label>}
      {row.mode==="url"&&<label>網頁網址（儲存時系統會把整份網頁抓進來存檔，之後開啟直接讀系統資料，不再連外部）<input name={`webpage_url_${i}`} type="url" placeholder="https://…" defaultValue={row.existing?.url??""}/><span className="muted tiny">Canva 簡報和 YouTube 影片也選這個：把分享連結貼進來就好，系統會自動在系統裡播放，不用下載檔案。Canva 貼之前先按「分享」，把權限設成「任何人可檢視」；YouTube 貼 youtu.be 或 youtube.com 的影片連結即可（短影音 Shorts 也可以）。</span></label>}
    </div>)}
    {rows.length<10&&<button type="button" className="ghost video-link-add" onClick={()=>setRows(prev=>[...prev,{id:nextId.current++,mode:"url"}])}><Plus size={15}/> 新增匯入網頁</button>}
  </section>;
}
